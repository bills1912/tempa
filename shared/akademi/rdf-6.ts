/** Kursus RDF — Bab 7: Graf spasial dengan GeoSPARQL (geometri WKT, jarak, di-dalam-wilayah, hierarki wilayah + statistik). */
import type { Pelajaran } from './tipe.ts';
import { P } from './rdf-1.ts';
import { Q } from './rdf-3.ts';

/** Prefiks Turtle untuk data spasial. */
export const PG = `${P}
@prefix geo: <http://www.opengis.net/ont/geosparql#> .`;

/** Prefiks SPARQL untuk kueri spasial. */
export const QG = `${Q}
PREFIX geo: <http://www.opengis.net/ont/geosparql#>
PREFIX geof: <http://www.opengis.net/def/function/geosparql/>
PREFIX uom: <http://www.opengis.net/def/uom/OGC/1.0/>`;

/** Wilayah administratif + kebun + fasilitas di sekitar Desa Lontar (koordinat CRS84: bujur lintang). */
export const WILAYAH = `${PG}

# --- hierarki wilayah ---
ex:Sumut       a ex:Provinsi  ; ex:nama "Sumatera Utara" .
ex:Paluta      a ex:Kabupaten ; ex:nama "Padang Lawas Utara" ; ex:bagianDari ex:Sumut .
ex:Halongonan  a ex:Kecamatan ; ex:nama "Halongonan" ; ex:bagianDari ex:Paluta .
ex:Dolok       a ex:Kecamatan ; ex:nama "Dolok" ; ex:bagianDari ex:Paluta .

ex:Lontar a ex:Desa ; ex:nama "Lontar" ; ex:bagianDari ex:Halongonan ; ex:penduduk 1840 ;
    geo:hasGeometry [ geo:asWKT "POLYGON((99.60 1.38, 99.63 1.38, 99.63 1.41, 99.60 1.41, 99.60 1.38))"^^geo:wktLiteral ] .
ex:Sigama a ex:Desa ; ex:nama "Sigama" ; ex:bagianDari ex:Halongonan ; ex:penduduk 2310 ;
    geo:hasGeometry [ geo:asWKT "POLYGON((99.63 1.38, 99.66 1.38, 99.66 1.41, 99.63 1.41, 99.63 1.38))"^^geo:wktLiteral ] .
ex:Batang a ex:Desa ; ex:nama "Batang" ; ex:bagianDari ex:Dolok ; ex:penduduk 1525 ;
    geo:hasGeometry [ geo:asWKT "POLYGON((99.60 1.41, 99.66 1.41, 99.66 1.44, 99.60 1.44, 99.60 1.41))"^^geo:wktLiteral ] .

# --- kebun (titik) ---
ex:KebunTono a ex:Kebun ; ex:komoditas ex:Kopi  ; ex:pemilik ex:Tono ;
    geo:hasGeometry [ geo:asWKT "POINT(99.642 1.394)"^^geo:wktLiteral ] .
ex:KebunAgus a ex:Kebun ; ex:komoditas ex:Sawit ; ex:pemilik ex:Agus ;
    geo:hasGeometry [ geo:asWKT "POINT(99.655 1.402)"^^geo:wktLiteral ] .
ex:KebunSari a ex:Kebun ; ex:komoditas ex:Kopi  ; ex:pemilik ex:Sari ;
    geo:hasGeometry [ geo:asWKT "POINT(99.612 1.392)"^^geo:wktLiteral ] .
ex:KebunRini a ex:Kebun ; ex:komoditas ex:Kopi  ; ex:pemilik ex:Rini ;
    geo:hasGeometry [ geo:asWKT "POINT(99.620 1.425)"^^geo:wktLiteral ] .
ex:KebunWati a ex:Kebun ; ex:komoditas ex:Sawit ; ex:pemilik ex:Wati ;
    geo:hasGeometry [ geo:asWKT "POINT(99.605 1.385)"^^geo:wktLiteral ] .

# --- fasilitas ---
ex:Puskesmas a ex:Fasilitas ; ex:nama "Puskesmas Halongonan" ;
    geo:hasGeometry [ geo:asWKT "POINT(99.640 1.400)"^^geo:wktLiteral ] .
ex:SungaiBarumun a ex:Sungai ; ex:nama "Sungai Barumun" ;
    geo:hasGeometry [ geo:asWKT "LINESTRING(99.595 1.396, 99.630 1.393, 99.670 1.398)"^^geo:wktLiteral ] .`;

/* ---------------------------------------------------------------- */
const L22: Pelajaran = {
  id: 'rdf-22', judul: 'Lokasi sebagai Data: Geometri & WKT', menit: 18,
  ringkas: 'geo:Feature, geo:hasGeometry, geo:asWKT, dan aturan emas urutan koordinat bujur–lintang.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Peta di dinding kantor desa',
      panggung: { jenis: 'graf', ttl: `${PG}
ex:KebunTono a ex:Kebun .
ex:KebunTono ex:pemilik ex:Tono .
ex:KebunTono geo:hasGeometry ex:GeomKebunTono .
ex:GeomKebunTono geo:asWKT "POINT(99.642 1.394)"^^geo:wktLiteral .
ex:KebunTono ex:beradaDi ex:Sigama .` },
      dialog: [
        { siapa: 'narator', teks: 'Awal Desember. Hujan deras seminggu terakhir membuat Sungai Barumun meluap. Kantor desa ramai.' },
        { siapa: 'ratna', teks: 'Pak Kades minta kita menandai **di mana** saja kebun warga, supaya bisa dibandingkan dengan peta genangan dari citra satelit. Selama ini graf kita tahu **siapa** dan **apa**, tapi belum tahu **di mana**.' },
        { siapa: 'dika', teks: 'Gampang, Bu. Tambah saja triple [[ex:KebunTono ex:lokasi "dekat sungai"]]!' },
        { siapa: 'ratna', teks: '"Dekat sungai" tidak bisa dihitung komputer. Kita butuh **koordinat**. Standar internasionalnya bernama **GeoSPARQL** dari OGC, organisasi yang juga membuat standar GIS seperti WMS dan GeoPackage.', tampil: 3 },
        { siapa: 'ratna', teks: 'Polanya dua langkah: sebuah **fitur** (benda di dunia nyata, seperti kebun) [[geo:hasGeometry]] sebuah **geometri**, lalu geometri itu [[geo:asWKT]] sebuah teks koordinat.', tampil: 6, sorot: ['ex:KebunTono', 'ex:GeomKebunTono'] },
        { siapa: 'kamu', teks: 'Kenapa harus dipisah? Kenapa tidak langsung [[ex:KebunTono geo:asWKT "..."]]?' },
        { siapa: 'ratna', teks: 'Karena satu fitur bisa punya **banyak geometri**: titik pusat untuk peta kecil, poligon batas untuk menghitung luas, atau hasil digitasi tahun berbeda. Fitur adalah "kebunnya", geometri adalah "gambarnya".', tampil: 7 },
      ],
    },
    {
      jenis: 'materi', judul: 'WKT: menulis bentuk dengan teks',
      isi: `**WKT** (*Well-Known Text*) menulis geometri sebagai teks biasa. Di GeoSPARQL, teks ini diberi tipe data [[geo:wktLiteral]].

Tiga bentuk yang paling sering dipakai:`,
      poin: [
        '[[POINT(99.642 1.394)]]: satu titik, misalnya kebun, puskesmas, atau lokasi stasiun cuaca.',
        '[[LINESTRING(99.595 1.396, 99.630 1.393)]]: garis, misalnya sungai, jalan, atau jalur pipa.',
        '[[POLYGON((x1 y1, x2 y2, x3 y3, x1 y1))]]: area tertutup. Titik pertama dan terakhir **sama**, misalnya batas desa, petak sawah, atau jejak citra satelit.',
        'Dalam satu pasangan, angka dipisah **spasi**. Antar-pasangan dipisah **koma**.',
      ],
      kode: { bahasa: 'turtle', teks: `@prefix ex: <http://lontar.desa/> .
@prefix geo: <http://www.opengis.net/ont/geosparql#> .

ex:Sigama a geo:Feature ;
    geo:hasGeometry [
        geo:asWKT "POLYGON((99.63 1.38, 99.66 1.38, 99.66 1.41, 99.63 1.41, 99.63 1.38))"^^geo:wktLiteral
    ] .` },
      awas: '**Aturan emas: bujur dulu, baru lintang** ([[POINT(x y)]] = [[POINT(bujur lintang)]]), sesuai sistem koordinat CRS84 yang dipakai bawaan GeoSPARQL. Google Maps menampilkan "lintang, bujur", jadi urutannya terbalik. Kesalahan ini sangat umum: titik Sumatera Utara bisa "terlempar" ke Samudra Hindia!',
    },
    {
      jenis: 'walkthrough', bahasa: 'turtle', judul: 'Membaca data spasial desa',
      pengantar: 'Perhatikan bagaimana **blank node** ([[[ ... ]]]) dipakai untuk geometri. Geometrinya tidak perlu nama sendiri, cukup "milik" fiturnya.',
      kode: `@prefix ex: <http://lontar.desa/> .
@prefix geo: <http://www.opengis.net/ont/geosparql#> .
ex:Sigama a ex:Desa ; ex:penduduk 2310 ;
    geo:hasGeometry [ geo:asWKT "POLYGON((99.63 1.38, 99.66 1.38, 99.66 1.41, 99.63 1.41, 99.63 1.38))"^^geo:wktLiteral ] .
ex:KebunTono a ex:Kebun ; ex:komoditas ex:Kopi ;
    geo:hasGeometry [ geo:asWKT "POINT(99.642 1.394)"^^geo:wktLiteral ] .
ex:SungaiBarumun a ex:Sungai ;
    geo:hasGeometry [ geo:asWKT "LINESTRING(99.595 1.396, 99.630 1.393, 99.670 1.398)"^^geo:wktLiteral ] .`,
      langkah: [
        { baris: [1, 2], teks: 'Dua prefiks: [[ex:]] untuk data desa dan [[geo:]] untuk kosakata GeoSPARQL.' },
        { baris: [3, 4], teks: 'Desa Sigama: data statistik (penduduk) dan geometri **poligon** batas desa hidup berdampingan dalam satu graf.' },
        { baris: [5, 6], teks: 'Kebun Tono berupa **titik**. Urutannya bujur 99.642, lintang 1.394.' },
        { baris: [7, 8], teks: 'Sungai berupa **garis** dengan tiga titik belok. Nanti kita bisa bertanya "kebun mana yang jaraknya < 500 m dari sungai?"' },
      ],
    },
    {
      jenis: 'latihan', mode: 'turtle', judul: 'Tandai kebun Budi di peta',
      instruksi: `Budi baru membuka kebun kopi di Lontar. Hasil GPS di HP-nya menampilkan **"1.390, 99.618"** (format Google Maps: lintang, bujur).

Catat ke graf:
- [[ex:KebunBudi]] bertipe [[ex:Kebun]] dan [[geo:Feature]], komoditas [[ex:Kopi]], pemilik [[ex:Budi]].
- Geometrinya (boleh blank node) berupa **titik** dengan tipe data [[geo:wktLiteral]]. Ingat aturan emas urutan koordinat!`,
      awal: `${PG}

ex:KebunBudi `,
      solusi: `${PG}

ex:KebunBudi a ex:Kebun , geo:Feature ;
    ex:komoditas ex:Kopi ;
    ex:pemilik ex:Budi ;
    geo:hasGeometry [ geo:asWKT "POINT(99.618 1.390)"^^geo:wktLiteral ] .`,
      cek: [
        { pesan: 'KebunBudi bertipe ex:Kebun dan geo:Feature', ada: 'ex:KebunBudi a ex:Kebun , geo:Feature .' },
        { pesan: 'Komoditas Kopi, pemilik Budi', ada: 'ex:KebunBudi ex:komoditas ex:Kopi ; ex:pemilik ex:Budi .' },
        { pesan: 'Ada pola geo:hasGeometry → geo:asWKT', ada: 'ex:KebunBudi geo:hasGeometry _:g . _:g geo:asWKT _:w .' },
        { pesan: 'Koordinat ditulis POINT(bujur lintang) = POINT(99.618 1.390)', re: 'POINT\\s*\\(\\s*99\\.618\\s+1\\.390?\\s*\\)' },
        { pesan: 'Literal bertipe geo:wktLiteral', re: '"\\s*POINT[^"]*"\\^\\^geo:wktLiteral' },
      ],
      petunjuk: [
        'Google Maps: lintang 1.390, bujur 99.618. WKT: bujur dulu → [[POINT(99.618 1.390)]].',
        'Dua tipe sekaligus: [[ex:KebunBudi a ex:Kebun , geo:Feature ;]]',
        'Geometri blank node: [[geo:hasGeometry [ geo:asWKT "POINT(99.618 1.390)"^^geo:wktLiteral ] .]]',
      ],
    },
    {
      jenis: 'kuis', pertanyaan: 'Kantor BPS Kabupaten Padang Lawas Utara berada sekitar lintang **1,38° LU**, bujur **99,6° BT**. Penulisan WKT mana yang **benar**?',
      opsi: ['[[POINT(1.38 99.6)]]', '[[POINT(99.6 1.38)]]', '[[POINT(99.6, 1.38)]]', '[[POLYGON(99.6 1.38)]]'],
      jawaban: 1,
      penjelasan: 'WKT CRS84: bujur (x) dulu lalu lintang (y), dipisah **spasi**, bukan koma. Koma hanya memisahkan antar-titik. POLYGON butuh minimal 4 pasangan dan kurung ganda.',
    },
  ],
};

/* ---------------------------------------------------------------- */
const L23: Pelajaran = {
  id: 'rdf-23', judul: 'Bertanya Soal Jarak & Wilayah', menit: 22,
  ringkas: 'Fungsi GeoSPARQL geof:distance, geof:sfWithin, dan geof:sfIntersects di dalam FILTER, BIND, dan SELECT.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Siapa yang dekat puskesmas?',
      dialog: [
        { siapa: 'dika', teks: 'Petugas puskesmas mau mengunjungi petani yang kebunnya **kurang dari 2 km** dari puskesmas untuk cek kesehatan pascabanjir. Saya harus buka QGIS?' },
        { siapa: 'ratna', teks: 'Tidak perlu. GeoSPARQL menyediakan **fungsi spasial** yang bisa dipakai langsung di SPARQL, sama seperti [[STRLEN]] atau [[ROUND]]. Prefiksnya [[geof:]].' },
        { siapa: 'ratna', teks: 'Yang paling sering dipakai: [[geof:distance(?a, ?b, uom:metre)]] untuk jarak, [[geof:sfWithin(?a, ?b)]] untuk "a di dalam b", dan [[geof:sfIntersects(?a, ?b)]] untuk "a bersinggungan dengan b".' },
        { siapa: 'kamu', teks: 'Jadi pertanyaan spasial dan pertanyaan biasa bisa digabung dalam **satu kueri**? Misalnya "kebun kopi milik anggota KT Makmur yang berada di Desa Sigama"?' },
        { siapa: 'ratna', teks: 'Tepat! Itulah kekuatan graf spasial: relasi sosial, data statistik, dan lokasi hidup di satu tempat. Di GIS biasa, kamu harus *join* banyak tabel dan *layer* secara manual.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Fungsi spasial GeoSPARQL',
      isi: `Fungsi [[geof:]] menerima literal WKT. Karena geometri disimpan lewat [[geo:hasGeometry]] lalu [[geo:asWKT]], gunakan **property path** [[geo:hasGeometry/geo:asWKT]] untuk langsung mengambil teksnya.`,
      poin: [
        '[[geof:distance(?a, ?b, uom:metre)]] → jarak terdekat (angka). Ganti [[uom:kilometre]] untuk km.',
        '[[geof:area(?poligon, uom:hectare)]] → luas poligon. Satuan lain: [[uom:squareMetre]], [[uom:squareKilometre]].',
        '[[geof:sfWithin(?a, ?b)]] → [[true]] bila a seluruhnya di dalam b (titik di dalam desa).',
        '[[geof:sfContains(?a, ?b)]] → kebalikannya: a memuat b.',
        '[[geof:sfIntersects(?a, ?b)]] → a dan b bersentuhan atau berpotongan (jejak citra menutupi kebun). Kebalikannya [[geof:sfDisjoint]].',
      ],
      kode: { bahasa: 'sparql', teks: `PREFIX geo:  <http://www.opengis.net/ont/geosparql#>
PREFIX geof: <http://www.opengis.net/def/function/geosparql/>
PREFIX uom:  <http://www.opengis.net/def/uom/OGC/1.0/>

SELECT ?kebun ?jarak
WHERE {
  ?kebun a ex:Kebun ; geo:hasGeometry/geo:asWKT ?titik .
  ex:Puskesmas geo:hasGeometry/geo:asWKT ?pkm .
  BIND(geof:distance(?titik, ?pkm, uom:metre) AS ?jarak)
}
ORDER BY ?jarak` },
      awas: 'Awalan "sf" berarti **Simple Features**, standar topologi OGC/ISO 19125. Triple store sungguhan (GraphDB, Apache Jena + GeoSPARQL, Oxigraph, QLever) memakai **indeks spasial** (R-tree), sehingga kueri ini tetap cepat untuk jutaan geometri.',
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'Jarak setiap kebun ke puskesmas',
      pengantar: 'Ikuti mesin bekerja: pola menemukan setiap kebun beserta titiknya, lalu [[BIND]] menghitung jarak dengan rumus haversine, dan [[ORDER BY]] mengurutkan dari yang terdekat.',
      data: WILAYAH,
      kode: `${QG}
SELECT ?kebun ?jarak
WHERE {
  ?kebun a ex:Kebun ; geo:hasGeometry/geo:asWKT ?titik .
  ex:Puskesmas geo:hasGeometry/geo:asWKT ?pkm .
  BIND(ROUND(geof:distance(?titik, ?pkm, uom:metre)) AS ?jarak)
}
ORDER BY ?jarak`,
      catatan: ['Kebun Tono hanya ±700 m dari puskesmas, sedangkan Kebun Rini di Desa Batang lebih dari 3 km.', '[[ROUND]] dipakai agar jarak tampil sebagai meter bulat.'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Kebun di dalam Desa Sigama',
      instruksi: `Pak Kades Sigama meminta daftar kebun yang **berada di dalam batas Desa Sigama**, beserta **komoditasnya**. Jangan memakai triple lokasi tertulis karena memang tidak ada. Gunakan **geometri** dan [[geof:sfWithin]].

Tampilkan 2 kolom: kebun dan komoditas.`,
      data: WILAYAH,
      awal: `${QG}

SELECT ?kebun ?komoditas
WHERE {
  ?kebun a ex:Kebun ;
         ex:komoditas ?komoditas ;
         geo:hasGeometry/geo:asWKT ?titik .
  # ambil poligon Desa Sigama, lalu saring dengan geof:sfWithin

}`,
      solusi: `${QG}
SELECT ?kebun ?komoditas
WHERE {
  ?kebun a ex:Kebun ; ex:komoditas ?komoditas ; geo:hasGeometry/geo:asWKT ?titik .
  ex:Sigama geo:hasGeometry/geo:asWKT ?batas .
  FILTER(geof:sfWithin(?titik, ?batas))
}`,
      wajib: [{ re: 'geof:sfWithin|geof:sfContains', pesan: 'Memakai fungsi topologi geof:sfWithin (atau sfContains)' }],
      petunjuk: ['Ambil poligon desa: [[ex:Sigama geo:hasGeometry/geo:asWKT ?batas .]]', 'Saring: [[FILTER(geof:sfWithin(?titik, ?batas))]]'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Kunjungan puskesmas radius 2 km', urut: true,
      instruksi: `Petugas puskesmas akan mengunjungi pemilik kebun yang jaraknya **kurang dari 2000 meter** dari [[ex:Puskesmas]].

Tampilkan **pemilik** dan **jarak** (meter, bulatkan dengan [[ROUND]]), urut dari yang **terdekat**.`,
      data: WILAYAH,
      awal: `${QG}

SELECT ?pemilik ?jarak
WHERE {
  ?kebun ex:pemilik ?pemilik ;
         geo:hasGeometry/geo:asWKT ?titik .

}`,
      solusi: `${QG}
SELECT ?pemilik ?jarak
WHERE {
  ?kebun ex:pemilik ?pemilik ; geo:hasGeometry/geo:asWKT ?titik .
  ex:Puskesmas geo:hasGeometry/geo:asWKT ?pkm .
  BIND(ROUND(geof:distance(?titik, ?pkm, uom:metre)) AS ?jarak)
  FILTER(?jarak < 2000)
}
ORDER BY ?jarak`,
      wajib: [{ re: 'geof:distance', pesan: 'Memakai geof:distance' }],
      petunjuk: ['Hitung dulu dengan BIND: [[BIND(ROUND(geof:distance(?titik, ?pkm, uom:metre)) AS ?jarak)]]', 'Lalu [[FILTER(?jarak < 2000)]] dan [[ORDER BY ?jarak]].'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Kamu ingin mencari **desa yang dilalui Sungai Barumun** (garis sungai memotong poligon desa). Fungsi mana yang paling tepat?',
      opsi: ['[[geof:sfWithin(?sungai, ?desa)]]', '[[geof:sfIntersects(?sungai, ?desa)]]', '[[geof:distance(?sungai, ?desa) > 0]]', '[[geof:area(?sungai)]]'],
      jawaban: 1,
      penjelasan: 'Sungai yang panjang tidak berada **seluruhnya** di dalam satu desa, jadi sfWithin bernilai false. sfIntersects bernilai true bila ada bagian sungai yang memotong desa. Jarak > 0 justru berarti tidak bersentuhan.',
    },
  ],
};

/* ---------------------------------------------------------------- */
const L24: Pelajaran = {
  id: 'rdf-24', judul: 'Hierarki Wilayah & Statistik Spasial', menit: 22,
  ringkas: 'Menggabungkan kode wilayah (provinsi → desa) lewat property path dengan luas dan kepadatan penduduk.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Tabel BPS bertemu peta',
      panggung: { jenis: 'graf', ttl: `${PG}
ex:Paluta ex:bagianDari ex:Sumut .
ex:Halongonan ex:bagianDari ex:Paluta .
ex:Dolok ex:bagianDari ex:Paluta .
ex:Lontar ex:bagianDari ex:Halongonan .
ex:Sigama ex:bagianDari ex:Halongonan .
ex:Batang ex:bagianDari ex:Dolok .` },
      dialog: [
        { siapa: 'kamu', teks: 'Bu, di kantor statistik kami, wilayah punya kode bertingkat: provinsi, kabupaten, kecamatan, desa. Tabel penduduk ada per desa, tapi laporan sering diminta per kecamatan atau kabupaten.', tampil: 8 },
        { siapa: 'ratna', teks: 'Di graf, hierarki itu cukup ditulis satu tingkat saja: [[ex:Lontar ex:bagianDari ex:Halongonan]], [[ex:Halongonan ex:bagianDari ex:Paluta]], dan seterusnya.', sorot: ['ex:Lontar', 'ex:Halongonan'] },
        { siapa: 'dika', teks: 'Lalu untuk mencari semua desa di Sumatera Utara? Harus tulis tiga pola berantai?' },
        { siapa: 'ratna', teks: 'Ingat **property path**: [[?desa ex:bagianDari+ ex:Sumut]]. Tanda [[+]] berarti "satu tingkat atau lebih", jadi berapa pun kedalamannya tetap ketemu.', sorot: ['ex:Sumut'] },
        { siapa: 'ratna', teks: 'Dan karena setiap desa juga punya poligon, kita bisa menghitung **luas** dan **kepadatan penduduk** langsung dari graf, tanpa menunggu tabel luas wilayah dari dinas lain.' },
      ],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Penduduk per kecamatan', urut: true,
      instruksi: `Hitung **total penduduk per kecamatan** di Kabupaten Padang Lawas Utara. Tampilkan **nama kecamatan** dan **total penduduk**, urut dari total **terbesar**.`,
      data: WILAYAH,
      awal: `${QG}

SELECT ?kecamatan (SUM(?jiwa) AS ?total)
WHERE {
  ?desa a ex:Desa ; ex:penduduk ?jiwa .

}
`,
      solusi: `${QG}
SELECT ?kecamatan (SUM(?jiwa) AS ?total)
WHERE {
  ?desa a ex:Desa ; ex:penduduk ?jiwa ; ex:bagianDari ?kec .
  ?kec a ex:Kecamatan ; ex:nama ?kecamatan .
}
GROUP BY ?kecamatan
ORDER BY DESC(?total)`,
      petunjuk: ['Sambungkan desa ke kecamatan: [[?desa ex:bagianDari ?kec . ?kec ex:nama ?kecamatan .]]', 'Lalu [[GROUP BY ?kecamatan]] dan [[ORDER BY DESC(?total)]].'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Semua desa di Sumatera Utara',
      instruksi: `Tampilkan **nama semua desa** yang (secara bertingkat) merupakan bagian dari [[ex:Sumut]]. Data **tidak** punya triple langsung [[desa ex:bagianDari ex:Sumut]], jadi gunakan property path.`,
      data: WILAYAH,
      awal: `${QG}

SELECT ?nama
WHERE {
  ?desa a ex:Desa ; ex:nama ?nama ;
        ex:bagianDari ex:Sumut .
}`,
      solusi: `${QG}
SELECT ?nama WHERE { ?desa a ex:Desa ; ex:nama ?nama ; ex:bagianDari+ ex:Sumut . }`,
      wajib: [{ re: 'bagianDari\\s*[+*]', pesan: 'Memakai property path ex:bagianDari+ (atau *)' }],
      petunjuk: ['Ganti [[ex:bagianDari]] menjadi [[ex:bagianDari+]].'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Kepadatan penduduk dari poligon', urut: true,
      instruksi: `Hitung **kepadatan penduduk** (jiwa per km²) setiap desa dari **luas poligonnya**.

Tampilkan **nama desa** dan **kepadatan** yang dibulatkan dengan [[ROUND]], urut dari yang **terpadat**.

Rumus: [[penduduk / luas_km²]], dengan luas dari [[geof:area(?batas, uom:squareKilometre)]].`,
      data: WILAYAH,
      awal: `${QG}

SELECT ?nama ?kepadatan
WHERE {
  ?desa a ex:Desa ; ex:nama ?nama ; ex:penduduk ?jiwa ;
        geo:hasGeometry/geo:asWKT ?batas .

}`,
      solusi: `${QG}
SELECT ?nama ?kepadatan
WHERE {
  ?desa a ex:Desa ; ex:nama ?nama ; ex:penduduk ?jiwa ; geo:hasGeometry/geo:asWKT ?batas .
  BIND(ROUND(?jiwa / geof:area(?batas, uom:squareKilometre)) AS ?kepadatan)
}
ORDER BY DESC(?kepadatan)`,
      wajib: [{ re: 'geof:area', pesan: 'Luas dihitung dengan geof:area' }],
      petunjuk: ['[[BIND(ROUND(?jiwa / geof:area(?batas, uom:squareKilometre)) AS ?kepadatan)]]', 'Urutkan: [[ORDER BY DESC(?kepadatan)]]'],
    },
    {
      jenis: 'materi', judul: 'Data spasial nyata yang bisa kamu hubungkan',
      isi: `Pola yang baru kamu pelajari dipakai oleh banyak knowledge graph spasial terbuka:`,
      poin: [
        '**Wikidata**: properti [[wdt:P625]] (koordinat) untuk jutaan tempat, lengkap dengan hierarki wilayah [[wdt:P131]] ("terletak di wilayah administratif").',
        '**LinkedGeoData / OSM**: data OpenStreetMap (jalan, sungai, bangunan) dalam bentuk RDF.',
        '**GeoNames**: gazetir nama tempat dunia dengan IRI unik per lokasi.',
        '**Kode wilayah**: kode wilayah Kemendagri atau kode BPS bisa dijadikan bagian IRI (misalnya [[ex:wil/1220]]) agar data dari banyak dinas tersambung otomatis.',
        '**Indikator statistik**: kosakata **RDF Data Cube** ([[qb:]]) menempelkan angka (penduduk, PDRB, produksi) ke wilayah dan periode, lalu GeoSPARQL menjawab "di mana".',
      ],
      awas: 'Menyimpan **kode wilayah resmi** sebagai bagian identitas adalah kunci integrasi. Nama bisa sama ("Sigama" ada di beberapa kabupaten) atau berubah karena pemekaran, tetapi kode wilayah unik.',
    },
    {
      jenis: 'kuis', pertanyaan: 'Pemekaran: Kecamatan Dolok dipecah, dan Desa Batang kini masuk kecamatan baru [[ex:DolokBaru]] (tetap di Paluta). Triple **minimal** apa yang perlu diubah agar kueri [[ex:bagianDari+ ex:Sumut]] tetap benar?',
      opsi: ['Semua triple desa di Sumut', 'Hanya ubah [[ex:Batang ex:bagianDari ...]] lalu tambah [[ex:DolokBaru ex:bagianDari ex:Paluta]]', 'Tambah [[ex:Batang ex:bagianDari ex:Sumut]]', 'Tidak bisa dilakukan di graf'],
      jawaban: 1,
      penjelasan: 'Karena hierarki hanya ditulis satu tingkat, cukup ganti induk Batang dan sambungkan kecamatan baru ke kabupaten. Property path otomatis menelusuri rantai barunya.',
    },
  ],
};

export default [L22, L23, L24];
