/** Kursus RDF — Bab 8–9: RDFS & inferensi, kosakata bersama, proyek knowledge graph, RDF vs property graph. */
import type { Pelajaran } from './tipe.ts';
import { P } from './rdf-1.ts';
import { Q } from './rdf-3.ts';

const PR = `${P}
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .`;

export const SKEMA_DESA = `${PR}

ex:Petani   rdfs:subClassOf ex:Warga .
ex:Guru     rdfs:subClassOf ex:Warga .
ex:PetaniKopi rdfs:subClassOf ex:Petani .

ex:Tono a ex:PetaniKopi ; ex:nama "Tono" .
ex:Agus a ex:Petani ; ex:nama "Agus" .
ex:Budi a ex:Guru ; ex:nama "Budi" .
ex:Sari a ex:Warga ; ex:nama "Sari" .`;

/* ---------------------------------------------------------------- */
const L18: Pelajaran = {
  id: 'rdf-18', judul: 'RDFS: Kelas Bertingkat & Inferensi', menit: 20,
  ringkas: 'rdfs:subClassOf, label, dan bagaimana mesin menyimpulkan fakta baru secara otomatis.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Petani juga warga, kan?',
      panggung: { jenis: 'graf', ttl: `${PR}
ex:Tono a ex:PetaniKopi .
ex:Agus a ex:Petani .
ex:Budi a ex:Guru .
ex:PetaniKopi rdfs:subClassOf ex:Petani .
ex:Petani rdfs:subClassOf ex:Warga .
ex:Guru rdfs:subClassOf ex:Warga .` },
      dialog: [
        { siapa: 'dika', teks: 'Bu, saya jalankan [[SELECT ?w WHERE { ?w a ex:Warga }]], hasilnya **kosong**! Padahal Tono, Agus, dan Budi jelas warga desa.', tampil: 4 },
        { siapa: 'ratna', teks: 'Karena di data kita tertulis Tono adalah [[ex:PetaniKopi]], Agus [[ex:Petani]], Budi [[ex:Guru]]. Tidak ada yang tertulis [[ex:Warga]]. Komputer tidak tahu bahwa petani adalah warga.' },
        { siapa: 'ratna', teks: 'Kita bisa **mengajari** komputer dengan triple juga: [[ex:PetaniKopi rdfs:subClassOf ex:Petani]], yang artinya "setiap petani kopi adalah petani".', tampil: 5, sorot: ['ex:PetaniKopi', 'ex:Petani'] },
        { siapa: 'ratna', teks: '"Setiap petani adalah warga", dan "setiap guru adalah warga".', tampil: 7, sorot: ['ex:Warga'] },
        { siapa: 'kamu', teks: 'Jadi kalau Tono petani kopi, dan petani kopi adalah petani, dan petani adalah warga… maka **Tono adalah warga**!' },
        { siapa: 'ratna', teks: 'Itulah **inferensi**: mesin menarik kesimpulan baru dari aturan. Fakta "Tono adalah warga" tidak pernah kita tulis, tapi mesin bisa menyimpulkannya. Aturan seperti ini disebut **skema** atau **ontologi**, dan kosakatanya bernama **RDFS**.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Kosakata RDFS yang paling penting',
      isi: `RDFS (RDF Schema) adalah kosakata standar untuk mendeskripsikan kelas dan properti:`,
      poin: [
        '[[rdfs:subClassOf]]: kelas A adalah bagian dari kelas B. Setiap anggota A otomatis anggota B.',
        '[[rdfs:subPropertyOf]]: properti a lebih khusus dari b. Misalnya [[ex:ayahDari]] ⊂ [[ex:orangTuaDari]].',
        '[[rdfs:domain]] / [[rdfs:range]]: kelas subjek / objek sebuah properti (dibahas di pelajaran berikut).',
        '[[rdfs:label]]: nama tampilan untuk manusia, bisa berbahasa: [[\"Petani Kopi\"@id]].',
        '[[rdfs:comment]]: penjelasan atau definisi.',
        '[[rdfs:Class]]: kelas dari semua kelas.',
      ],
      kode: { bahasa: 'turtle', teks: `ex:PetaniKopi a rdfs:Class ;
    rdfs:subClassOf ex:Petani ;
    rdfs:label "Petani Kopi"@id , "Coffee Farmer"@en ;
    rdfs:comment "Petani yang komoditas utamanya kopi." .` },
      awas: 'Inferensi bersifat **transitif**: PetaniKopi ⊂ Petani ⊂ Warga, jadi PetaniKopi ⊂ Warga juga. Mesin terus menyimpulkan sampai tidak ada fakta baru lagi.',
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'Kueri yang sama, kini dengan inferensi',
      pengantar: 'Di graf ini, panah **ungu putus-putus** adalah fakta hasil **inferensi**, bukan ditulis manusia. Perhatikan: pola [[?w a ex:Warga]] kini menemukan semua orang.',
      inferensi: true,
      data: SKEMA_DESA,
      kode: `${Q}
SELECT ?w ?nama
WHERE {
  ?w a ex:Warga .
  ?w ex:nama ?nama .
}`,
      catatan: ['Triple seperti [[ex:Tono a ex:Warga]] tidak ada di data asli. Mesin inferensi menambahkannya dari rantai subClassOf, dan pola pun menemukannya.'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Berapa jumlah warga sebenarnya?', inferensi: true,
      instruksi: `Inferensi RDFS **aktif** untuk latihan ini (lihat panah ungu di graf). Hitung **jumlah semua [[ex:Warga]]**, termasuk yang tercatat sebagai Petani, PetaniKopi, atau Guru. Hasilnya satu kolom bernama bebas.`,
      data: SKEMA_DESA,
      awal: `${Q}

SELECT
WHERE {

}`,
      solusi: `${Q}
SELECT (COUNT(?w) AS ?jumlah) WHERE { ?w a ex:Warga . }`,
      petunjuk: ['Tanpa GROUP BY, COUNT menghitung semua baris.', '[[SELECT (COUNT(?w) AS ?jumlah) WHERE { ?w a ex:Warga . }]]'],
    },
    {
      jenis: 'latihan', mode: 'turtle', judul: 'Rancang skema komoditas',
      instruksi: `Buat hierarki kelas untuk komoditas di Pustaka Lontar:

- [[ex:Kopi]] dan [[ex:Sawit]] adalah subkelas dari [[ex:Perkebunan]].
- [[ex:Perkebunan]] adalah subkelas dari [[ex:Komoditas]].
- Beri [[ex:Kopi]] label [[\"Kopi\"@id]] dan [[\"Coffee\"@en]].
- [[ex:KopiArabika]] adalah subkelas dari [[ex:Kopi]].`,
      awal: `${PR}

`,
      solusi: `${PR}

ex:Kopi rdfs:subClassOf ex:Perkebunan ;
        rdfs:label "Kopi"@id , "Coffee"@en .
ex:Sawit rdfs:subClassOf ex:Perkebunan .
ex:Perkebunan rdfs:subClassOf ex:Komoditas .
ex:KopiArabika rdfs:subClassOf ex:Kopi .`,
      cek: [
        { pesan: 'Kopi dan Sawit subkelas Perkebunan', ada: 'ex:Kopi rdfs:subClassOf ex:Perkebunan . ex:Sawit rdfs:subClassOf ex:Perkebunan .' },
        { pesan: 'Perkebunan subkelas Komoditas', ada: 'ex:Perkebunan rdfs:subClassOf ex:Komoditas .' },
        { pesan: 'Label Kopi dalam dua bahasa', ada: 'ex:Kopi rdfs:label "Kopi"@id , "Coffee"@en .' },
        { pesan: 'KopiArabika subkelas Kopi', ada: 'ex:KopiArabika rdfs:subClassOf ex:Kopi .' },
      ],
      petunjuk: ['Setiap hubungan subkelas adalah satu triple: [[A rdfs:subClassOf B .]]', 'Label berbahasa: [[rdfs:label \"Kopi\"@id , \"Coffee\"@en]]'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Diketahui [[ex:A rdfs:subClassOf ex:B]], [[ex:B rdfs:subClassOf ex:C]], dan [[ex:x a ex:A]]. Fakta mana yang **bisa disimpulkan**?',
      opsi: ['[[ex:x a ex:C]]', '[[ex:C a ex:x]]', '[[ex:C rdfs:subClassOf ex:A]]', 'Tidak ada'],
      jawaban: 0,
      penjelasan: 'x anggota A → anggota B → anggota C. Subkelas hanya "naik" ke atas, tidak turun, jadi C bukan subkelas A.',
    },
  ],
};

/* ---------------------------------------------------------------- */
const L19: Pelajaran = {
  id: 'rdf-19', judul: 'Domain, Range, dan Kosakata Bersama', menit: 18,
  ringkas: 'rdfs:domain/range sebagai aturan inferensi (bukan validasi), FOAF & schema.org, prinsip Linked Data.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Siapa yang bisa meminjam buku?',
      dialog: [
        { siapa: 'ratna', teks: 'Kita bisa memberi tahu mesin bahwa predikat [[ex:meminjam]] selalu punya subjek seorang **Warga** dan objek sebuah **Buku**.' },
        { siapa: 'dika', teks: 'Oh, seperti aturan validasi! Jadi kalau ada yang menulis [[ex:Lontar ex:meminjam ex:Budi]], mesin akan menolak?' },
        { siapa: 'ratna', teks: 'Nah, ini **jebakan** yang sering menipu orang. RDFS **tidak menolak** apa pun. Mesin malah akan **menyimpulkan** bahwa Lontar adalah Warga dan Budi adalah Buku! 😅' },
        { siapa: 'kamu', teks: 'Hah? Jadi [[rdfs:domain]] dan [[rdfs:range]] itu bukan pagar, melainkan aturan untuk menarik kesimpulan?' },
        { siapa: 'ratna', teks: 'Tepat. Untuk validasi (menolak data yang salah), dunia RDF punya standar lain bernama **SHACL**. Mari kita lihat inferensinya.' },
      ],
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'Domain & range menyimpulkan tipe',
      pengantar: 'Data hanya menyatakan siapa meminjam apa. Tipe Warga dan Buku **disimpulkan** dari domain dan range (panah ungu).',
      inferensi: true,
      data: `${PR}
ex:meminjam rdfs:domain ex:Warga ;
            rdfs:range  ex:Buku .
ex:Rini ex:meminjam ex:BukuKopi .
ex:Agus ex:meminjam ex:BukuSawit .`,
      kode: `${Q}
SELECT ?benda ?tipe
WHERE {
  ?benda a ?tipe .
}`,
      catatan: ['Tidak ada satu pun triple [[a]] di data asli. Semuanya hasil inferensi: subjek [[ex:meminjam]] → Warga, objek → Buku.'],
    },
    {
      jenis: 'materi', judul: 'Linked Data dan kosakata bersama',
      isi: `Tim Berners-Lee (penemu Web) merumuskan **4 prinsip Linked Data**:

1. Pakai **IRI** sebagai nama benda.
2. Pakai IRI **HTTP** agar bisa dicari di web.
3. Saat IRI dibuka, sediakan informasi yang berguna (dalam RDF).
4. Sertakan **tautan ke IRI lain** agar orang bisa menemukan lebih banyak hal.

Dengan memakai **kosakata bersama**, datamu langsung "nyambung" dengan data orang lain:`,
      poin: [
        '**FOAF**: orang dan relasi sosial, misalnya [[foaf:Person]], [[foaf:name]], [[foaf:knows]].',
        '**schema.org**: dipakai Google, Bing, dan lainnya, misalnya [[schema:Book]], [[schema:Place]], [[schema:author]].',
        '**SKOS**: daftar istilah dan klasifikasi, misalnya [[skos:Concept]], [[skos:broader]], [[skos:prefLabel]].',
        '**Wikidata**: knowledge graph terbuka raksasa yang bisa ditanya dengan SPARQL di query.wikidata.org.',
        '[[owl:sameAs]]: menyatakan dua IRI menunjuk benda yang sama, misalnya data desa kita dan Wikidata.',
      ],
      kode: { bahasa: 'turtle', teks: `@prefix ex:   <http://lontar.desa/> .
@prefix foaf: <http://xmlns.com/foaf/0.1/> .
@prefix owl:  <http://www.w3.org/2002/07/owl#> .

ex:Budi a foaf:Person ;
        foaf:name "Budi Santoso" ;
        foaf:knows ex:Sari .
ex:Indonesia owl:sameAs <http://www.wikidata.org/entity/Q252> .` },
    },
    {
      jenis: 'latihan', mode: 'turtle', judul: 'Pakai kosakata FOAF',
      instruksi: `Tulis ulang data pertemanan memakai **FOAF** agar bisa dipahami sistem lain:

- [[ex:Budi]] dan [[ex:Sari]] adalah [[foaf:Person]].
- Nama mereka ([[foaf:name]]): "Budi Santoso" dan "Sari Lubis".
- Budi kenal Sari ([[foaf:knows]]).

Prefiks FOAF: [[<http://xmlns.com/foaf/0.1/>]].`,
      awal: `${P}
@prefix foaf: <http://xmlns.com/foaf/0.1/> .

ex:Budi ex:nama "Budi Santoso" ; ex:kenal ex:Sari .
ex:Sari ex:nama "Sari Lubis" .`,
      solusi: `${P}
@prefix foaf: <http://xmlns.com/foaf/0.1/> .

ex:Budi a foaf:Person ; foaf:name "Budi Santoso" ; foaf:knows ex:Sari .
ex:Sari a foaf:Person ; foaf:name "Sari Lubis" .`,
      cek: [
        { pesan: 'Budi dan Sari bertipe [[foaf:Person]]', ada: 'ex:Budi a foaf:Person . ex:Sari a foaf:Person .' },
        { pesan: 'Nama memakai [[foaf:name]]', ada: 'ex:Budi foaf:name "Budi Santoso" . ex:Sari foaf:name "Sari Lubis" .' },
        { pesan: 'Pertemanan memakai [[foaf:knows]]', ada: 'ex:Budi foaf:knows ex:Sari .' },
        { pesan: 'Tidak lagi memakai [[ex:nama]] / [[ex:kenal]]', tidak: 'ex:Budi ex:kenal ex:Sari . ex:Budi ex:nama "Budi Santoso" . ex:Sari ex:nama "Sari Lubis" .' },
      ],
      petunjuk: ['Ganti [[ex:nama]] dengan [[foaf:name]] dan [[ex:kenal]] dengan [[foaf:knows]].', 'Tambahkan [[a foaf:Person ;]] untuk keduanya.'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Skema menyatakan [[ex:meminjam rdfs:range ex:Buku]]. Lalu ada data [[ex:Rini ex:meminjam ex:Sigama]]. Apa yang dilakukan mesin RDFS?',
      opsi: ['Menolak data karena Sigama bukan buku', 'Menyimpulkan [[ex:Sigama a ex:Buku]]', 'Menghapus triple itu', 'Mengabaikan skema'],
      jawaban: 1,
      penjelasan: 'RDFS hanya untuk **inferensi**. Untuk validasi data (menolak yang salah), pakai **SHACL**.',
    },
  ],
};

/* ---------------------------------------------------------------- */
export const DATA_KOPI = `${PR}

ex:KTMakmur a ex:KelompokTani ; ex:nama "KT Makmur" ; ex:diDesa ex:Sigama .
ex:KTSejahtera a ex:KelompokTani ; ex:nama "KT Sejahtera" ; ex:diDesa ex:Lontar .

ex:Tono a ex:Petani ; ex:nama "Tono" ; ex:anggota ex:KTMakmur ; ex:punyaKebun ex:K1 .
ex:Rini a ex:Petani ; ex:nama "Rini" ; ex:anggota ex:KTMakmur ; ex:punyaKebun ex:K2 ; ex:ikutPelatihan ex:Sekolah1 .
ex:Lina a ex:Petani ; ex:nama "Lina" ; ex:anggota ex:KTMakmur ; ex:punyaKebun ex:K3 .
ex:Wati a ex:Petani ; ex:nama "Wati" ; ex:anggota ex:KTSejahtera ; ex:punyaKebun ex:K4 ; ex:ikutPelatihan ex:Sekolah1 .
ex:Agus a ex:Petani ; ex:nama "Agus" ; ex:anggota ex:KTSejahtera ; ex:punyaKebun ex:K5 .

ex:K1 ex:luasHa 1.75 ; ex:produksiKg 1400 ; ex:varietas "Arabika" .
ex:K2 ex:luasHa 2.5  ; ex:produksiKg 2250 ; ex:varietas "Arabika" .
ex:K3 ex:luasHa 1.0  ; ex:produksiKg 700  ; ex:varietas "Robusta" .
ex:K4 ex:luasHa 0.8  ; ex:produksiKg 560  ; ex:varietas "Robusta" .
ex:K5 ex:luasHa 1.5  ; ex:produksiKg 1050 ; ex:varietas "Arabika" .

ex:Sekolah1 a ex:Pelatihan ; ex:nama "Sekolah Lapang Kopi 2026" ; ex:penyuluh ex:PakHasan .
ex:PakHasan ex:nama "Pak Hasan" .`;

const L20: Pelajaran = {
  id: 'rdf-20', judul: 'Proyek: Knowledge Graph Kopi Lontar', menit: 30,
  ringkas: 'Studi kasus menyeluruh: memodelkan data kelompok tani kopi lalu menjawab pertanyaan nyata.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Permintaan Pak Kades',
      panggung: { jenis: 'graf', ttl: DATA_KOPI },
      dialog: [
        { siapa: 'narator', teks: 'Sebulan berlalu. Pak Kades datang sendiri ke Pustaka Lontar membawa map tebal.' },
        { siapa: 'ratna', teks: '"Bu Ratna, kabupaten mau menyalurkan bantuan bibit kopi. Saya perlu data **kelompok tani, kebun, produksi, dan pelatihan**, dan bisa ditanya kapan saja."' },
        { siapa: 'ratna', teks: 'Ini proyek pertamamu yang sesungguhnya. Saya sudah siapkan sebagian datanya; lihat grafnya di samping. Geser-geser simpulnya supaya rapi.' },
        { siapa: 'dika', teks: 'Ada kelompok tani, petani anggota, kebun dengan luas dan produksi, sampai pelatihan dengan penyuluhnya. Semua tersambung!' },
        { siapa: 'kamu', teks: 'Tugas saya: menambahkan data yang kurang, lalu menjawab pertanyaan-pertanyaan Pak Kades dengan SPARQL.' },
        { siapa: 'ratna', teks: 'Betul. Kerjakan satu per satu. Semua yang sudah kamu pelajari akan terpakai di sini. 💪' },
      ],
    },
    {
      jenis: 'latihan', mode: 'turtle', judul: 'Bagian 1 — Tambahkan anggota baru',
      instruksi: `Ada petani baru, **Hendra**, yang bergabung dengan **KT Sejahtera**. Tulis datanya dalam Turtle:

- [[ex:Hendra]] adalah [[ex:Petani]], nama "Hendra", anggota [[ex:KTSejahtera]].
- Ia punya kebun [[ex:K6]] dengan luas 2.0 ha, produksi 1600 kg, varietas "Arabika".
- Lokasi kebunnya ([[ex:lokasi]]) berupa **blank node** dengan [[ex:lat]] 1.49 dan [[ex:lon]] 99.52.`,
      awal: `${PR}

# Data baru: Hendra
`,
      solusi: `${PR}

ex:Hendra a ex:Petani ; ex:nama "Hendra" ; ex:anggota ex:KTSejahtera ; ex:punyaKebun ex:K6 .
ex:K6 ex:luasHa 2.0 ; ex:produksiKg 1600 ; ex:varietas "Arabika" ;
      ex:lokasi [ ex:lat 1.49 ; ex:lon 99.52 ] .`,
      cek: [
        { pesan: 'Hendra adalah Petani bernama "Hendra"', ada: 'ex:Hendra a ex:Petani ; ex:nama "Hendra" .' },
        { pesan: 'Hendra anggota KT Sejahtera dan punya kebun K6', ada: 'ex:Hendra ex:anggota ex:KTSejahtera ; ex:punyaKebun ex:K6 .' },
        { pesan: 'Data kebun K6 lengkap (luas, produksi, varietas)', ada: 'ex:K6 ex:luasHa 2.0 ; ex:produksiKg 1600 ; ex:varietas "Arabika" .' },
        { pesan: 'Lokasi K6 berupa blank node dengan lat & lon', ada: 'ex:K6 ex:lokasi [ ex:lat 1.49 ; ex:lon 99.52 ] .' },
      ],
      petunjuk: ['Dua subjek: [[ex:Hendra]] dan [[ex:K6]]. Pakai [[;]] untuk masing-masing.', 'Lokasi: [[ex:lokasi [ ex:lat 1.49 ; ex:lon 99.52 ]]]'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Bagian 2 — Produksi per kelompok tani', urut: true,
      instruksi: `Pak Kades bertanya: **berapa total produksi kopi (kg) setiap kelompok tani?** Tampilkan **nama kelompok** dan **total produksi**, urutkan dari terbesar.

Telusuri: kelompok ← anggota ← petani → kebun → produksi.`,
      data: DATA_KOPI,
      awal: `${Q}

SELECT ?namaKT (SUM(?kg) AS ?total)
WHERE {
  ?petani ex:anggota ?kt .

}
`,
      solusi: `${Q}
SELECT ?namaKT (SUM(?kg) AS ?total) WHERE { ?petani ex:anggota ?kt ; ex:punyaKebun ?k . ?k ex:produksiKg ?kg . ?kt ex:nama ?namaKT . } GROUP BY ?namaKT ORDER BY DESC(?total)`,
      wajib: [{ re: 'GROUP\\s+BY', pesan: 'Memakai GROUP BY' }],
      petunjuk: ['Tambahkan pola: [[?petani ex:punyaKebun ?k . ?k ex:produksiKg ?kg . ?kt ex:nama ?namaKT .]]', 'Akhiri dengan [[GROUP BY ?namaKT ORDER BY DESC(?total)]].'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Bagian 3 — Calon penerima bibit',
      instruksi: `Bibit diprioritaskan untuk petani dengan kebun **minimal 1.5 ha**. Tampilkan **nama petani**, **luas** kebunnya, dan **nama pelatihan yang pernah diikuti bila ada** (kosong bila belum pernah).`,
      data: DATA_KOPI,
      awal: `${Q}

SELECT ?nama ?luas ?pelatihan
WHERE {

}`,
      solusi: `${Q}
SELECT ?nama ?luas ?pelatihan WHERE {
  ?p a ex:Petani ; ex:nama ?nama ; ex:punyaKebun ?k .
  ?k ex:luasHa ?luas .
  FILTER(?luas >= 1.5)
  OPTIONAL { ?p ex:ikutPelatihan ?s . ?s ex:nama ?pelatihan . }
}`,
      wajib: [{ re: 'OPTIONAL', pesan: 'Memakai OPTIONAL untuk pelatihan' }, { re: 'FILTER', pesan: 'Memakai FILTER untuk luas' }],
      petunjuk: ['Pola wajib: petani → nama, petani → kebun → luas. Lalu [[FILTER(?luas >= 1.5)]].', 'Pelatihan: [[OPTIONAL { ?p ex:ikutPelatihan ?s . ?s ex:nama ?pelatihan . }]]'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Bagian 4 — Penyuluh tiap petani',
      instruksi: `Untuk koordinasi, tampilkan **nama petani** dan **nama penyuluh** yang pernah membina mereka. Gunakan **satu pola property path** dari petani ke nama penyuluh.`,
      data: DATA_KOPI,
      awal: `${Q}

SELECT ?petani ?penyuluh
WHERE {
  ?p ex:nama ?petani .

}`,
      solusi: `${Q}
SELECT ?petani ?penyuluh WHERE { ?p ex:nama ?petani . ?p ex:ikutPelatihan/ex:penyuluh/ex:nama ?penyuluh . }`,
      wajib: [{ re: 'ikutPelatihan\\s*/', pesan: 'Memakai property path dengan [[/]]' }],
      petunjuk: ['Rantainya: ikutPelatihan → penyuluh → nama.', '[[?p ex:ikutPelatihan/ex:penyuluh/ex:nama ?penyuluh .]]'],
    },
    {
      jenis: 'cerita', judul: 'Laporan diserahkan',
      dialog: [
        { siapa: 'narator', teks: 'Sore itu, laporan dari knowledge graph Kopi Lontar dicetak dan diserahkan ke Pak Kades.' },
        { siapa: 'ratna', teks: '"Kalau kabupaten bertanya hal baru minggu depan, kami tidak perlu membuat tabel baru. Cukup tulis kueri baru."' },
        { siapa: 'dika', teks: 'Dan kalau ada data baru, misalnya harga jual atau sertifikasi, kita tinggal menambah triple. Tidak perlu mengubah struktur tabel!' },
        { siapa: 'kamu', teks: 'Sekarang saya paham kenapa graf cocok untuk data yang terus tumbuh dan saling terhubung.' },
      ],
    },
  ],
};

/* ---------------------------------------------------------------- */
const L21: Pelajaran = {
  id: 'rdf-21', judul: 'RDF vs Property Graph & Langkah Selanjutnya', menit: 15,
  ringkas: 'Membandingkan RDF dengan property graph (Neo4j), lalu peta belajar berikutnya: OWL, SHACL, triple store, GraphRAG.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Satu keluarga, dua aliran',
      dialog: [
        { siapa: 'dika', teks: 'Bu, teman saya di kota bilang dia pakai **Neo4j** dan bahasa **Cypher**. Itu graph database juga kan? Kok beda dengan yang kita pelajari?' },
        { siapa: 'ratna', teks: 'Betul, Neo4j juga graph database, tapi dari aliran **property graph** (LPG, *Labeled Property Graph*). Konsep dasarnya sama: simpul dan sisi. Cara menyimpan dan bertanyanya yang berbeda.' },
        { siapa: 'ratna', teks: 'Ayo kita bandingkan, supaya kamu bisa memilih alat yang tepat nanti.' },
      ],
    },
    {
      jenis: 'materi', judul: 'RDF vs property graph',
      isi: `**Property graph** (Neo4j, Memgraph, Amazon Neptune mode Gremlin/openCypher): simpul dan sisi boleh punya **properti** (pasangan kunci–nilai) yang menempel langsung. Kuerinya memakai **Cypher** atau standar baru **GQL** (ISO, 2024).

**RDF** (yang kita pelajari): semuanya adalah triple, dengan nama global (IRI), standar W3C, dan inferensi lewat skema.`,
      kode: { bahasa: 'teks', teks: `-- Cypher (property graph): "siapa yang kenal Tono?"
MATCH (w:Warga)-[:KENAL]->(t:Warga {nama: "Tono"})
RETURN w.nama

# SPARQL (RDF): pertanyaan yang sama
SELECT ?nama WHERE { ?w ex:kenal ?t . ?t ex:nama "Tono" . ?w ex:nama ?nama . }` },
      poin: [
        '**RDF unggul**: standar terbuka, IRI global, mudah menggabungkan data lintas lembaga (Linked Data), dan inferensi berbasis ontologi.',
        '**Property graph unggul**: properti langsung pada sisi (misalnya [[KENAL {sejak: 2019}]]), kueri Cypher yang intuitif, serta ekosistem analitik graf (PageRank, komunitas).',
        'Celah keduanya makin kecil: **RDF-star / RDF 1.2** memungkinkan triple tentang triple, misalnya mencatat sejak kapan Budi kenal Sari.',
        'Aturan praktis: integrasi data antarlembaga dan knowledge graph pilih **RDF**; analitik jaringan dalam satu aplikasi sering memilih **property graph**.',
      ],
    },
    {
      jenis: 'kuis', pertanyaan: 'Beberapa dinas ingin **menggabungkan data** wilayah, komoditas, dan penduduk dari banyak sumber dengan identitas yang konsisten dan definisi bersama. Pilihan yang paling cocok?',
      opsi: ['RDF dengan IRI dan kosakata bersama', 'File Excel terpisah per dinas', 'Property graph tanpa skema bersama', 'Folder PDF'],
      jawaban: 0,
      penjelasan: 'Kekuatan RDF adalah **identitas global (IRI)** dan **kosakata bersama**, sehingga data lintas lembaga bisa disambung tanpa saling menimpa.',
    },
    {
      jenis: 'materi', judul: 'Peta belajar berikutnya',
      isi: `Kamu sudah menguasai fondasinya. Inilah langkah-langkah lanjutan bila ingin mendalami:`,
      poin: [
        '**Triple store sungguhan**: Apache Jena Fuseki (gratis), Oxigraph (ringan, bisa dari Python), GraphDB, Stardog, Virtuoso, dan Amazon Neptune.',
        '**Python**: pustaka [[rdflib]] untuk membaca/menulis Turtle dan menjalankan SPARQL dari kode, misalnya di pipeline data atau FastAPI.',
        '**OWL**: bahasa ontologi yang lebih kaya dari RDFS: kelas yang saling lepas, kardinalitas, properti transitif dan simetris.',
        '**SHACL**: validasi bentuk data, misalnya "setiap Petani wajib punya tepat satu nama".',
        '**Data statistik**: kosakata **RDF Data Cube** ([[qb:]]) dan **SDMX** untuk tabel statistik multidimensi, serta **GeoSPARQL** untuk kueri spasial.',
        '**Wikidata Query Service**: latihan SPARQL pada knowledge graph nyata dengan ratusan juta fakta.',
        '**GraphRAG**: knowledge graph sebagai sumber fakta terstruktur untuk LLM, agar jawaban AI lebih akurat dan bisa ditelusuri.',
      ],
    },
    {
      jenis: 'kuis', pertanyaan: 'Kamu ingin memastikan **setiap** petani di data punya tepat satu nama, dan data yang melanggar **ditolak**. Standar apa yang dipakai?',
      opsi: ['RDFS', 'SHACL', 'Turtle', 'SPARQL ORDER BY'],
      jawaban: 1,
      penjelasan: 'SHACL (Shapes Constraint Language) untuk **validasi**. RDFS/OWL untuk **inferensi**, sedangkan Turtle adalah format penulisan.',
    },
    {
      jenis: 'cerita', judul: 'Penutup',
      dialog: [
        { siapa: 'ratna', teks: 'Kamu sudah menempuh perjalanan panjang: dari papan tulis berisi lingkaran dan panah, sampai knowledge graph yang menjawab pertanyaan kabupaten.' },
        { siapa: 'dika', teks: 'Dari triple, IRI, literal, Turtle, SPARQL dengan FILTER, OPTIONAL, GROUP BY, property path, sampai inferensi. Keren! 🎉' },
        { siapa: 'ratna', teks: 'Ingat intinya: **dunia ini penuh hubungan**, dan graf adalah cara paling jujur untuk mencatatnya. Mulailah kecil, beri nama yang unik, pakai kosakata bersama, dan biarkan datamu tumbuh.' },
        { siapa: 'kamu', teks: 'Terima kasih, Bu Ratna, Dika. Saya siap membangun knowledge graph saya sendiri!' },
        { siapa: 'narator', teks: '**Kursus selesai.** Kamu bisa mengulang pelajaran mana pun kapan saja, karena setiap latihan menyimpan kodemu. Sampai jumpa di kursus Akademi berikutnya! 🐢' },
      ],
    },
  ],
};

export default [L18, L19, L20, L21];
