/** Kursus RDF — Bab 8: Citra satelit & big data (katalog citra ala STAC, observasi NDVI dengan SOSA, graf skala besar, proyek peringatan banjir). */
import type { Pelajaran } from './tipe.ts';
import { PG, QG, WILAYAH } from './rdf-6.ts';

export const PX = `${PG}
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .`;
export const QX = `${QG}
PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>`;

/** Jejak (footprint) satu ubin citra. */
const tapak = (x1: number, y1: number, x2: number, y2: number) =>
  `geo:hasGeometry [ geo:asWKT "POLYGON((${x1} ${y1}, ${x2} ${y1}, ${x2} ${y2}, ${x1} ${y2}, ${x1} ${y1}))"^^geo:wktLiteral ]`;

/** Katalog citra (meniru metadata STAC: platform, waktu akuisisi, tutupan awan, jejak). */
export const KATALOG = `${PX}

ex:S2A_20251105 a ex:Citra ; ex:platform "Sentinel-2A" ; ex:sensor "MSI" ; ex:resolusiM 10 ;
    ex:tanggal "2025-11-05"^^xsd:date ; ex:tutupanAwan 64.2 ; ${tapak(99.55, 1.35, 99.70, 1.46)} .
ex:S2B_20251110 a ex:Citra ; ex:platform "Sentinel-2B" ; ex:sensor "MSI" ; ex:resolusiM 10 ;
    ex:tanggal "2025-11-10"^^xsd:date ; ex:tutupanAwan 18.7 ; ${tapak(99.55, 1.35, 99.70, 1.46)} .
ex:S1A_20251128 a ex:Citra ; ex:platform "Sentinel-1A" ; ex:sensor "SAR" ; ex:resolusiM 10 ;
    ex:tanggal "2025-11-28"^^xsd:date ; ${tapak(99.50, 1.30, 99.80, 1.50)} .
ex:S2A_20251125 a ex:Citra ; ex:platform "Sentinel-2A" ; ex:sensor "MSI" ; ex:resolusiM 10 ;
    ex:tanggal "2025-11-25"^^xsd:date ; ex:tutupanAwan 7.9 ; ${tapak(99.55, 1.35, 99.70, 1.46)} .
ex:S2B_20251130 a ex:Citra ; ex:platform "Sentinel-2B" ; ex:sensor "MSI" ; ex:resolusiM 10 ;
    ex:tanggal "2025-11-30"^^xsd:date ; ex:tutupanAwan 3.1 ; ${tapak(99.66, 1.35, 99.80, 1.46)} .
ex:L9_20251121 a ex:Citra ; ex:platform "Landsat-9" ; ex:sensor "OLI" ; ex:resolusiM 30 ;
    ex:tanggal "2025-11-21"^^xsd:date ; ex:tutupanAwan 12.0 ; ${tapak(99.40, 1.20, 99.90, 1.60)} .

ex:KebunTono a ex:Kebun ; ex:pemilik ex:Tono ;
    geo:hasGeometry [ geo:asWKT "POINT(99.642 1.394)"^^geo:wktLiteral ] .`;

/** Observasi NDVI per kebun dengan kosakata SOSA (W3C/OGC), ditautkan ke citra sumbernya. */
const obs = (id: string, kebun: string, tgl: string, citra: string, nilai: number) =>
  `ex:${id} a sosa:Observation ; sosa:hasFeatureOfInterest ex:${kebun} ; sosa:observedProperty ex:NDVI ;
    sosa:resultTime "${tgl}"^^xsd:date ; sosa:hasSimpleResult ${nilai.toFixed(2)} ; prov:wasDerivedFrom ex:${citra} .`;
const NDVI_DATA: [string, number, number][] = [['Tono', 0.78, 0.41], ['Agus', 0.72, 0.70], ['Sari', 0.75, 0.39], ['Rini', 0.81, 0.79], ['Wati', 0.69, 0.46]];
export const OBSERVASI = `${PX}
@prefix sosa: <http://www.w3.org/ns/sosa/> .
@prefix prov: <http://www.w3.org/ns/prov#> .

${NDVI_DATA.map(([k, a, b]) => `${obs(`O_${k}_okt`, 'Kebun' + k, '2025-10-28', 'S2A_20251028', a)}
${obs(`O_${k}_nov`, 'Kebun' + k, '2025-11-25', 'S2A_20251125', b)}`).join('\n')}

ex:KebunTono ex:komoditas ex:Kopi .  ex:KebunAgus ex:komoditas ex:Sawit .
ex:KebunSari ex:komoditas ex:Kopi .  ex:KebunRini ex:komoditas ex:Kopi .  ex:KebunWati ex:komoditas ex:Sawit .`;

export const QS = `${QX}
PREFIX sosa: <http://www.w3.org/ns/sosa/>
PREFIX prov: <http://www.w3.org/ns/prov#>`;

/**
 * Sel grid tutupan lahan 2021 vs 2025 (deterministik), meniru hasil klasifikasi citra per sel 1 km.
 * Sengaja cukup banyak (48 sel × 3 triple) untuk merasakan kueri agregat di data "besar".
 */
const KELAS = ['Hutan', 'Sawit', 'Sawah', 'Permukiman'] as const;
function grid() {
  const kec = ['Halongonan', 'Dolok', 'Hulu', 'Batang'];
  const baris: string[] = [];
  let s = 555;
  const acak = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 48; i++) {
    const k = kec[i % 4];
    const a = acak() < 0.6 ? 'Hutan' : KELAS[1 + Math.floor(acak() * 3)];
    // tekanan konversi hutan → sawit paling tinggi di Dolok dan Hulu
    const t = k === 'Dolok' ? 0.75 : k === 'Hulu' ? 0.5 : k === 'Halongonan' ? 0.3 : 0.08;
    const r = acak();
    const b = a === 'Hutan' ? (r < t ? 'Sawit' : r < t + 0.08 ? 'Sawah' : a)
      : a === 'Sawah' ? (r < 0.35 ? 'Permukiman' : a)
      : a === 'Sawit' ? (r < 0.15 ? 'Permukiman' : a) : a;
    baris.push(`ex:Sel${String(i + 1).padStart(2, '0')} ex:kecamatan ex:${k} ; ex:tutupan2021 ex:${a} ; ex:tutupan2025 ex:${b} .`);
  }
  return baris.join('\n');
}
export const GRID = `${PX}

# 48 sel grid 1 km × 1 km hasil klasifikasi citra (2021 vs 2025)
${grid()}`;

/* ---------------------------------------------------------------- */
const L25: Pelajaran = {
  id: 'rdf-25', judul: 'Katalog Citra Satelit sebagai Graf', menit: 22,
  ringkas: 'Metadata citra ala STAC (platform, tanggal, tutupan awan, jejak) dan memilih citra yang tepat dengan SPARQL + GeoSPARQL.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Citra mana yang dipakai?',
      dialog: [
        { siapa: 'dika', teks: 'Bu, saya unduh daftar citra Sentinel-2 untuk November. Ada puluhan ubin! Ada yang tertutup awan 64%, ada yang jejaknya tidak menutupi desa kita sama sekali.' },
        { siapa: 'ratna', teks: 'Itu masalah sehari-hari analis citra satelit. Katalog modern seperti **STAC** (*SpatioTemporal Asset Catalog*) menyimpan metadata tiap citra: platform, waktu akuisisi, tutupan awan, resolusi, dan **jejak** (*footprint*) berupa poligon.' },
        { siapa: 'kamu', teks: 'Metadata itu kan juga hubungan: citra **diambil oleh** satelit, **pada** tanggal, **menutupi** wilayah. Berarti bisa dijadikan graf?' },
        { siapa: 'ratna', teks: 'Persis! Begitu katalog citra jadi graf, kita bisa bertanya dalam satu kueri: **"citra optik mana yang menutupi Kebun Tono, awannya di bawah 20%, setelah tanggal sekian?"** Pikselnya tetap disimpan di file (Cloud-Optimized GeoTIFF/Zarr), sedangkan graf menyimpan **pengetahuan tentang** pikselnya.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Pola data katalog citra',
      isi: `Setiap citra adalah satu simpul dengan atribut seperti metadata STAC. Data nyata biasanya memakai kosakata bersama: **DCAT** ([[dcat:Dataset]]) untuk katalog, **Dublin Core** ([[dct:temporal]]) untuk waktu, dan **GeoSPARQL** untuk jejak.`,
      kode: { bahasa: 'turtle', teks: `ex:S2B_20251110 a ex:Citra ;
    ex:platform    "Sentinel-2B" ;
    ex:sensor      "MSI" ;               # optik multispektral
    ex:resolusiM   10 ;
    ex:tanggal     "2025-11-10"^^xsd:date ;
    ex:tutupanAwan 18.7 ;                # persen (eo:cloud_cover di STAC)
    geo:hasGeometry [ geo:asWKT "POLYGON((99.55 1.35, 99.70 1.35, 99.70 1.46, 99.55 1.46, 99.55 1.35))"^^geo:wktLiteral ] .` },
      poin: [
        '**Optik** (Sentinel-2 MSI, Landsat OLI) melihat warna & inframerah, sehingga bisa menghitung NDVI, tetapi **terhalang awan**.',
        '**Radar SAR** (Sentinel-1) memancarkan gelombang mikro sendiri: **menembus awan** dan bisa dipakai malam hari. Sangat berguna untuk memetakan genangan banjir, karena air tampak gelap.',
        'Citra SAR tidak punya atribut tutupan awan. Gunakan [[OPTIONAL]] atau saring berdasarkan sensor.',
      ],
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'Citra yang menutupi Kebun Tono',
      pengantar: 'Mesin mencocokkan setiap citra dengan jejaknya, lalu [[geof:sfIntersects]] membuang citra yang jejaknya tidak menyentuh titik kebun.',
      data: KATALOG,
      kode: `${QX}
SELECT ?citra ?tgl ?platform
WHERE {
  ?citra a ex:Citra ; ex:tanggal ?tgl ; ex:platform ?platform ;
         geo:hasGeometry/geo:asWKT ?jejak .
  ex:KebunTono geo:hasGeometry/geo:asWKT ?kebun .
  FILTER(geof:sfIntersects(?jejak, ?kebun))
}
ORDER BY ?tgl`,
      catatan: ['Citra 30 November (Sentinel-2B) tidak muncul: jejaknya berada di sebelah timur (bujur 99.66–99.80), sedangkan Kebun Tono di 99.642.', 'Citra SAR 28 November tetap muncul karena jejaknya menutupi kebun.'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Pilih citra optik terbaik', urut: true,
      instruksi: `Untuk menghitung NDVI Kebun Tono, kamu butuh citra yang:

- sensornya **optik** (bukan [[\"SAR\"]]),
- jejaknya **menutupi** Kebun Tono,
- **tutupan awan < 20%**.

Tampilkan **citra**, **tanggal**, dan **tutupan awan**, urut dari **awan paling sedikit**.`,
      data: KATALOG,
      awal: `${QX}

SELECT ?citra ?tgl ?awan
WHERE {
  ?citra a ex:Citra ; ex:tanggal ?tgl ; ex:tutupanAwan ?awan ;
         geo:hasGeometry/geo:asWKT ?jejak .

}`,
      solusi: `${QX}
SELECT ?citra ?tgl ?awan
WHERE {
  ?citra a ex:Citra ; ex:tanggal ?tgl ; ex:tutupanAwan ?awan ; ex:sensor ?sensor ;
         geo:hasGeometry/geo:asWKT ?jejak .
  ex:KebunTono geo:hasGeometry/geo:asWKT ?kebun .
  FILTER(?sensor != "SAR" && ?awan < 20 && geof:sfIntersects(?jejak, ?kebun))
}
ORDER BY ?awan`,
      wajib: [{ re: 'geof:sf(Intersects|Contains|Within)', pesan: 'Memakai fungsi topologi (sfIntersects/sfContains) untuk jejak citra' }],
      petunjuk: ['Ambil titik kebun: [[ex:KebunTono geo:hasGeometry/geo:asWKT ?kebun .]]', 'Gabungkan syarat dengan [[&&]]: [[FILTER(?awan < 20 && geof:sfIntersects(?jejak, ?kebun))]]', 'Citra SAR tidak punya [[ex:tutupanAwan]], jadi otomatis tersaring oleh pola tersebut. Menambahkan syarat sensor tetap praktik yang baik.'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Selama banjir, langit Sumatera Utara tertutup awan tebal berhari-hari. Citra apa yang paling andal untuk **memetakan luas genangan**?',
      opsi: ['Sentinel-2 MSI (optik)', 'Landsat-9 OLI (optik)', 'Sentinel-1 SAR (radar)', 'Foto udara drone saat hujan'],
      jawaban: 2,
      penjelasan: 'Radar SAR menembus awan dan hujan ringan. Permukaan air yang halus memantulkan sinyal menjauhi satelit sehingga tampak gelap. Inilah dasar metode pemetaan banjir seperti rekomendasi UN-SPIDER.',
    },
  ],
};

/* ---------------------------------------------------------------- */
const L26: Pelajaran = {
  id: 'rdf-26', judul: 'Observasi NDVI dengan Kosakata SOSA', menit: 24,
  ringkas: 'Menyimpan hasil pengolahan citra sebagai observasi (sosa:Observation), menelusuri asal-usul (PROV), dan mendeteksi penurunan vegetasi.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Angka NDVI butuh konteks',
      panggung: { jenis: 'graf', ttl: `${PX}
@prefix sosa: <http://www.w3.org/ns/sosa/> .
@prefix prov: <http://www.w3.org/ns/prov#> .
ex:O_Tono_nov a sosa:Observation .
ex:O_Tono_nov sosa:hasFeatureOfInterest ex:KebunTono .
ex:O_Tono_nov sosa:observedProperty ex:NDVI .
ex:O_Tono_nov sosa:resultTime "2025-11-25"^^xsd:date .
ex:O_Tono_nov sosa:hasSimpleResult 0.41 .
ex:O_Tono_nov prov:wasDerivedFrom ex:S2A_20251125 .` },
      dialog: [
        { siapa: 'dika', teks: 'Saya sudah hitung NDVI dari citra. Kebun Tono **0,41**. Simpan saja [[ex:KebunTono ex:ndvi 0.41]], kan?', tampil: 6 },
        { siapa: 'ratna', teks: 'Lalu bulan depan kamu hitung lagi dan dapat 0,65. Triple mana yang benar? Kapan diukur? Dari citra apa? Angka penginderaan jauh **selalu** punya waktu dan sumber.' },
        { siapa: 'ratna', teks: 'Karena itu W3C dan OGC membuat kosakata **SOSA** (*Sensor, Observation, Sample, Actuator*). Setiap pengukuran adalah satu **observasi** yang punya: objek yang diamati, besaran, waktu, dan nilai.', tampil: 10, sorot: ['ex:O_Tono_nov'] },
        { siapa: 'ratna', teks: 'Lalu [[prov:wasDerivedFrom]] dari kosakata **PROV** mencatat asal-usulnya: NDVI ini diturunkan dari citra Sentinel-2A tanggal 25 November.', tampil: 11, sorot: ['ex:S2A_20251125'] },
        { siapa: 'kamu', teks: 'Jadi kalau citranya ternyata bermasalah, kita bisa menelusuri semua angka turunannya. Ini penting untuk **data resmi** yang harus bisa dipertanggungjawabkan!' },
      ],
    },
    {
      jenis: 'materi', judul: 'Pola observasi SOSA',
      isi: `SOSA adalah inti dari ontologi **SSN** (*Semantic Sensor Network*), standar W3C & OGC. Polanya cocok untuk data sensor IoT, stasiun cuaca, maupun hasil olahan citra satelit.`,
      kode: { bahasa: 'turtle', teks: `ex:O_Tono_nov a sosa:Observation ;
    sosa:hasFeatureOfInterest ex:KebunTono ;     # apa yang diamati
    sosa:observedProperty     ex:NDVI ;          # besaran apa
    sosa:resultTime           "2025-11-25"^^xsd:date ;
    sosa:hasSimpleResult      0.41 ;             # nilainya
    prov:wasDerivedFrom       ex:S2A_20251125 .  # dari citra mana` },
      poin: [
        '**NDVI** = (NIR − Merah) / (NIR + Merah). Rentangnya −1 sampai 1. Vegetasi sehat biasanya di atas 0,6, sedangkan air dan genangan di bawah 0.',
        'Satu kebun punya **banyak observasi** (deret waktu), sehingga perbandingan antar-waktu bisa dilakukan dengan join.',
        'Besaran lain tinggal ganti [[sosa:observedProperty]]: NDWI (air), suhu permukaan, curah hujan, atau tinggi muka air.',
      ],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Rata-rata NDVI per tanggal', urut: true,
      instruksi: `Hitung **rata-rata NDVI semua kebun untuk setiap tanggal observasi**. Tampilkan **tanggal** dan **rata-rata**, urut dari tanggal **terlama**.`,
      data: OBSERVASI,
      awal: `${QS}

SELECT ?tgl (AVG(?nilai) AS ?rata)
WHERE {
  ?o a sosa:Observation .

}
`,
      solusi: `${QS}
SELECT ?tgl (AVG(?nilai) AS ?rata)
WHERE {
  ?o a sosa:Observation ; sosa:observedProperty ex:NDVI ; sosa:resultTime ?tgl ; sosa:hasSimpleResult ?nilai .
}
GROUP BY ?tgl
ORDER BY ?tgl`,
      petunjuk: ['Ambil waktu dan nilai: [[sosa:resultTime ?tgl ; sosa:hasSimpleResult ?nilai]]', '[[GROUP BY ?tgl]] lalu [[ORDER BY ?tgl]].'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Deteksi penurunan vegetasi', urut: true,
      instruksi: `Cari kebun yang NDVI-nya **turun lebih dari 0,2** antara observasi **28 Oktober** dan **25 November 2025**, tanda kemungkinan rusak akibat banjir.

Tampilkan **kebun** dan **selisih** (NDVI November − NDVI Oktober, bernilai negatif), urut dari penurunan **terbesar** (selisih paling kecil).`,
      data: OBSERVASI,
      awal: `${QS}

SELECT ?kebun ?selisih
WHERE {
  ?a sosa:hasFeatureOfInterest ?kebun ; sosa:resultTime "2025-10-28"^^xsd:date ; sosa:hasSimpleResult ?sebelum .

}`,
      solusi: `${QS}
SELECT ?kebun ?selisih
WHERE {
  ?a sosa:hasFeatureOfInterest ?kebun ; sosa:resultTime "2025-10-28"^^xsd:date ; sosa:hasSimpleResult ?sebelum .
  ?b sosa:hasFeatureOfInterest ?kebun ; sosa:resultTime "2025-11-25"^^xsd:date ; sosa:hasSimpleResult ?sesudah .
  BIND(?sesudah - ?sebelum AS ?selisih)
  FILTER(?selisih < -0.2)
}
ORDER BY ?selisih`,
      petunjuk: ['Ambil observasi kedua untuk kebun yang **sama** (variabel ?kebun dipakai ulang): [[?b sosa:hasFeatureOfInterest ?kebun ; sosa:resultTime "2025-11-25"^^xsd:date ; sosa:hasSimpleResult ?sesudah .]]', '[[BIND(?sesudah - ?sebelum AS ?selisih)]] lalu [[FILTER(?selisih < -0.2)]].', 'Urutkan menaik: [[ORDER BY ?selisih]].'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Kebun Wati (sawit) juga turun drastis, padahal nanti ternyata **tidak tergenang**. Apa pelajaran terpentingnya?',
      opsi: ['NDVI pasti salah hitung', 'Penurunan NDVI adalah **indikasi**, bukan bukti. Perlu digabung dengan data lain (peta genangan, catatan peremajaan sawit, survei lapangan)', 'Kebun sawit tidak boleh diamati dengan citra', 'Hapus saja observasi Wati'],
      jawaban: 1,
      penjelasan: 'Banyak hal menurunkan NDVI: banjir, panen, peremajaan (replanting) sawit, kebakaran, atau awan yang lolos masking. Knowledge graph unggul karena bisa **menggabungkan** bukti dari berbagai sumber dalam satu kueri.',
    },
  ],
};

/* ---------------------------------------------------------------- */
const L27: Pelajaran = {
  id: 'rdf-27', judul: 'Graf di Skala Big Data', menit: 20,
  ringkas: 'Apa yang disimpan di graf vs di file raster, triple store skala besar, indeks, dan agregat perubahan tutupan lahan.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Satu provinsi, miliaran piksel',
      dialog: [
        { siapa: 'dika', teks: 'Bu, kalau seluruh Sumatera Utara diproses, satu citra Sentinel-2 punya lebih dari seratus juta piksel. Kalau tiap piksel jadi triple, graf kita meledak!' },
        { siapa: 'ratna', teks: 'Pertanyaan yang bagus. Jawabannya: **jangan simpan piksel di graf**. Piksel tetap di format raster yang efisien seperti **Cloud-Optimized GeoTIFF** atau **Zarr**, diolah dengan Google Earth Engine, xarray, atau Spark.' },
        { siapa: 'ratna', teks: 'Graf menyimpan **hasil yang bermakna**: ringkasan per kebun, per sel grid, per desa; metadata citra; asal-usul; dan hubungannya dengan data sosial-ekonomi. Ini disebut arsitektur **hibrida**.' },
        { siapa: 'kamu', teks: 'Seperti tabulasi sensus: kita tidak menyimpan setiap jawaban kuesioner di laporan, tapi agregat per wilayah, yang bisa ditelusuri ke data mentahnya.' },
        { siapa: 'ratna', teks: 'Analogi yang pas. Dan meski hanya hasil ringkasan, jumlahnya tetap besar, bisa jutaan sampai miliaran triple. Karena itu ada triple store khusus skala besar.' },
      ],
    },
    {
      jenis: 'materi', judul: 'Arsitektur graf + raster untuk data spasial besar',
      isi: `Pembagian kerja yang umum dipakai pada platform observasi bumi:`,
      poin: [
        '**Lapisan raster**: piksel citra di object storage (COG/Zarr), diakses per ubin. Pengolahan berat (NDVI, klasifikasi, deteksi air) dilakukan di sini.',
        '**Lapisan graf**: fitur (kebun, desa, sungai), observasi ringkas, metadata citra, kode wilayah, dan asal-usul. Inilah yang ditanya dengan SPARQL.',
        '**Triple store skala besar**: QLever dan Virtuoso (mampu memuat Wikidata/OSM utuh), GraphDB dan Apache Jena (dukungan GeoSPARQL dengan indeks spasial), Amazon Neptune (layanan cloud).',
        '**Indeks**: triple store mengindeks triple dalam beberapa urutan (SPO, POS, OSP), jadi pola apa pun bisa dicari cepat. Ditambah indeks spasial R-tree untuk fungsi [[geof:]].',
        '**Named graph**: kelompokkan triple per sumber atau per periode (misalnya satu graf per bulan pengolahan) agar mudah diganti, dihapus, atau diberi versi.',
        '**Pemuatan massal**: format N-Triples/N-Quads (satu triple per baris) mudah dipecah dan dimuat paralel. Pipeline biasanya menulisnya dari Python (rdflib/pyoxigraph) atau Spark.',
      ],
      awas: 'Aturan praktis: bila pertanyaanmu "berapa nilai piksel di koordinat ini?", gunakan raster. Bila pertanyaanmu "kebun siapa, di desa mana, yang turun NDVI-nya, dan apakah pemiliknya penerima bantuan?", gunakan graf.',
    },
    {
      jenis: 'walkthrough', bahasa: 'sparql', judul: 'Matriks perubahan tutupan lahan',
      pengantar: 'Data ini berisi 48 sel grid hasil klasifikasi citra tahun 2021 dan 2025. Kueri berikut membuat **matriks transisi**: berapa sel berubah dari kelas A ke kelas B. Ini analisis standar dalam studi perubahan tutupan lahan (LULC).',
      data: GRID,
      kode: `${QX}
SELECT ?dari ?ke (COUNT(?sel) AS ?jumlah)
WHERE {
  ?sel ex:tutupan2021 ?dari ; ex:tutupan2025 ?ke .
  FILTER(?dari != ?ke)
}
GROUP BY ?dari ?ke
ORDER BY DESC(?jumlah)`,
      catatan: ['[[FILTER(?dari != ?ke)]] membuang sel yang tidak berubah.', 'Pada data nyata, kueri yang sama berjalan di jutaan sel tanpa perubahan kode, cukup berganti triple store yang lebih kuat.'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Hotspot konversi hutan → sawit', urut: true,
      instruksi: `Pemerintah kabupaten ingin tahu kecamatan mana yang menjadi **hotspot konversi hutan menjadi sawit** antara 2021 dan 2025.

Hitung jumlah sel yang berubah dari [[ex:Hutan]] ke [[ex:Sawit]] per kecamatan. Tampilkan hanya kecamatan dengan **paling sedikit 3 sel** berubah, urut dari jumlah **terbanyak**.

Tampilkan 2 kolom: kecamatan dan jumlah.`,
      data: GRID,
      awal: `${QX}

SELECT ?kec (COUNT(?sel) AS ?jumlah)
WHERE {
  ?sel ex:kecamatan ?kec .

}
`,
      solusi: `${QX}
SELECT ?kec (COUNT(?sel) AS ?jumlah)
WHERE {
  ?sel ex:kecamatan ?kec ; ex:tutupan2021 ex:Hutan ; ex:tutupan2025 ex:Sawit .
}
GROUP BY ?kec
HAVING (COUNT(?sel) >= 3)
ORDER BY DESC(?jumlah)`,
      wajib: [{ re: 'HAVING', pesan: 'Memakai HAVING untuk menyaring hasil agregat' }],
      petunjuk: ['Pola perubahan: [[?sel ex:tutupan2021 ex:Hutan ; ex:tutupan2025 ex:Sawit .]]', 'Saring setelah dikelompokkan: [[GROUP BY ?kec HAVING (COUNT(?sel) >= 3)]]', 'Urutkan: [[ORDER BY DESC(?jumlah)]]'],
    },
    {
      jenis: 'kuis', pertanyaan: 'Tim kamu memproses mosaik Sentinel-2 seluruh Sumatera setiap bulan. Desain mana yang paling masuk akal?',
      opsi: [
        'Setiap piksel dijadikan triple dan dimuat ke triple store',
        'Raster di COG/Zarr; graf menyimpan ringkasan per fitur/wilayah, metadata citra, dan asal-usul, dikelompokkan per bulan dengan named graph',
        'Semua disimpan sebagai CSV di satu folder',
        'Graf tidak cocok untuk data satelit sama sekali',
      ],
      jawaban: 1,
      penjelasan: 'Arsitektur hibrida: raster untuk komputasi piksel, graf untuk pengetahuan dan hubungan. Named graph per periode memudahkan pemrosesan ulang (hapus satu graf bulan itu, muat ulang) tanpa mengganggu data lain.',
    },
  ],
};

/* ---------------------------------------------------------------- */
const BANJIR = `${WILAYAH}
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
@prefix prov: <http://www.w3.org/ns/prov#> .

ex:Rini ex:penerimaBantuan false .
ex:Tono ex:penerimaBantuan false .
ex:Sari ex:penerimaBantuan true .
ex:S1A_20251128 a ex:Citra ; ex:sensor "SAR" ; ex:tanggal "2025-11-28"^^xsd:date .`;

const GENANGAN = `ex:Genangan01 a ex:Genangan ;
    prov:wasDerivedFrom ex:S1A_20251128 ;
    geo:hasGeometry [ geo:asWKT "POLYGON((99.605 1.388, 99.650 1.388, 99.650 1.400, 99.605 1.400, 99.605 1.388))"^^geo:wktLiteral ] .`;

export const BANJIR_LENGKAP = `${BANJIR}

${GENANGAN}`;

const L28: Pelajaran = {
  id: 'rdf-28', judul: 'Proyek: Graf Peringatan Banjir', menit: 35,
  ringkas: 'Menggabungkan genangan dari citra SAR, batas desa, kebun, dan data sosial untuk laporan dampak banjir.',
  langkah: [
    {
      jenis: 'cerita', judul: 'Rapat darurat di kantor desa',
      dialog: [
        { siapa: 'narator', teks: 'Kamis pagi. Sentinel-1 melintas tanggal 28 November dan hasil olahannya baru tiba: sebuah poligon genangan di sepanjang Sungai Barumun.' },
        { siapa: 'ratna', teks: 'Pak Kades butuh tiga jawaban sebelum siang: **desa mana** yang tergenang dan berapa penduduknya, **kebun siapa** yang terendam, dan **daftar peringatan** yang bisa langsung dikirim ke petugas lapangan.' },
        { siapa: 'dika', teks: 'Kalau pakai cara lama: buka QGIS, potong layer, ekspor ke Excel, VLOOKUP ke data penduduk, VLOOKUP lagi ke data penerima bantuan…' },
        { siapa: 'kamu', teks: 'Atau satu graf yang sudah berisi semuanya, ditambah beberapa kueri. Ayo kita kerjakan!' },
      ],
    },
    {
      jenis: 'latihan', mode: 'turtle', judul: 'Bagian 1 — Catat poligon genangan',
      instruksi: `Masukkan hasil deteksi air dari citra radar ke graf:

- [[ex:Genangan01]] bertipe [[ex:Genangan]].
- Asal-usulnya: [[prov:wasDerivedFrom ex:S1A_20251128]].
- Geometri **poligon** (blank node boleh) dengan titik sudut berurutan:
  (99.605, 1.388) → (99.650, 1.388) → (99.650, 1.400) → (99.605, 1.400) → kembali ke titik awal.`,
      awal: `${PG}
@prefix prov: <http://www.w3.org/ns/prov#> .

`,
      solusi: `${PG}
@prefix prov: <http://www.w3.org/ns/prov#> .

${GENANGAN}`,
      cek: [
        { pesan: 'Genangan01 bertipe ex:Genangan', ada: 'ex:Genangan01 a ex:Genangan .' },
        { pesan: 'Asal-usul dari citra S1A_20251128', ada: 'ex:Genangan01 prov:wasDerivedFrom ex:S1A_20251128 .' },
        { pesan: 'Ada geometri geo:hasGeometry → geo:asWKT', ada: 'ex:Genangan01 geo:hasGeometry _:g . _:g geo:asWKT _:w .' },
        { pesan: 'Poligon tertutup: POLYGON((99.605 1.388, … , 99.605 1.388))', re: 'POLYGON\\s*\\(\\(\\s*99\\.605\\s+1\\.388\\s*,\\s*99\\.650?\\s+1\\.388\\s*,\\s*99\\.650?\\s+1\\.4(00?)?\\s*,\\s*99\\.605\\s+1\\.4(00?)?\\s*,\\s*99\\.605\\s+1\\.388\\s*\\)\\)' },
        { pesan: 'Literal bertipe geo:wktLiteral', re: '"\\s*POLYGON[^"]*"\\^\\^geo:wktLiteral' },
      ],
      petunjuk: ['Setiap sudut ditulis "bujur lintang", antar-sudut dipisah koma.', 'Titik terakhir harus sama dengan titik pertama agar poligon tertutup.', '[[geo:hasGeometry [ geo:asWKT "POLYGON((99.605 1.388, 99.650 1.388, 99.650 1.400, 99.605 1.400, 99.605 1.388))"^^geo:wktLiteral ] .]]'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Bagian 2 — Desa terdampak & penduduknya', urut: true,
      instruksi: `Cari **desa yang bersinggungan** dengan poligon genangan apa pun. Tampilkan **nama desa** dan **penduduk**, urut dari penduduk **terbanyak**.`,
      data: BANJIR_LENGKAP,
      awal: `${QX}

SELECT ?nama ?penduduk
WHERE {
  ?g a ex:Genangan ; geo:hasGeometry/geo:asWKT ?air .

}`,
      solusi: `${QX}
SELECT ?nama ?penduduk
WHERE {
  ?g a ex:Genangan ; geo:hasGeometry/geo:asWKT ?air .
  ?desa a ex:Desa ; ex:nama ?nama ; ex:penduduk ?penduduk ; geo:hasGeometry/geo:asWKT ?batas .
  FILTER(geof:sfIntersects(?batas, ?air))
}
ORDER BY DESC(?penduduk)`,
      wajib: [{ re: 'geof:sfIntersects', pesan: 'Memakai geof:sfIntersects (genangan bisa melintasi batas desa)' }],
      petunjuk: ['Genangan bisa melintasi beberapa desa, jadi gunakan [[geof:sfIntersects]], bukan sfWithin.', '[[FILTER(geof:sfIntersects(?batas, ?air))]]'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Bagian 3 — Kebun terendam & status bantuan',
      instruksi: `Cari **kebun yang titiknya berada di dalam genangan**. Tampilkan **pemilik**, **komoditas**, dan status [[ex:penerimaBantuan]] pemiliknya. Bila status bantuan tidak tercatat, baris tetap tampil (kolom kosong).`,
      data: BANJIR_LENGKAP,
      awal: `${QX}

SELECT ?pemilik ?komoditas ?bantuan
WHERE {
  ?kebun a ex:Kebun ; ex:pemilik ?pemilik ; ex:komoditas ?komoditas ;
         geo:hasGeometry/geo:asWKT ?titik .

}`,
      solusi: `${QX}
SELECT ?pemilik ?komoditas ?bantuan
WHERE {
  ?kebun a ex:Kebun ; ex:pemilik ?pemilik ; ex:komoditas ?komoditas ; geo:hasGeometry/geo:asWKT ?titik .
  ?g a ex:Genangan ; geo:hasGeometry/geo:asWKT ?air .
  FILTER(geof:sfWithin(?titik, ?air))
  OPTIONAL { ?pemilik ex:penerimaBantuan ?bantuan }
}`,
      wajib: [{ re: 'OPTIONAL', pesan: 'Memakai OPTIONAL untuk status bantuan' }, { re: 'geof:sf(Within|Contains|Intersects)', pesan: 'Memakai fungsi topologi GeoSPARQL' }],
      petunjuk: ['[[FILTER(geof:sfWithin(?titik, ?air))]]', 'Status bantuan tidak selalu ada: [[OPTIONAL { ?pemilik ex:penerimaBantuan ?bantuan }]]'],
    },
    {
      jenis: 'latihan', mode: 'sparql', judul: 'Bagian 4 — Bentuk triple peringatan',
      instruksi: `Buat graf peringatan untuk petugas lapangan dengan [[CONSTRUCT]]. Untuk setiap kebun di dalam genangan, bentuk dua triple:

- [[?kebun ex:status ex:Terendam]]
- [[?kebun ex:buktiDari ?g]] (genangan yang merendamnya)`,
      data: BANJIR_LENGKAP,
      awal: `${QX}

CONSTRUCT {

}
WHERE {

}`,
      solusi: `${QX}
CONSTRUCT {
  ?kebun ex:status ex:Terendam .
  ?kebun ex:buktiDari ?g .
}
WHERE {
  ?kebun a ex:Kebun ; geo:hasGeometry/geo:asWKT ?titik .
  ?g a ex:Genangan ; geo:hasGeometry/geo:asWKT ?air .
  FILTER(geof:sfWithin(?titik, ?air))
}`,
      petunjuk: ['Pola WHERE sama dengan Bagian 3 (tanpa pemilik/bantuan).', 'Templat: [[CONSTRUCT { ?kebun ex:status ex:Terendam . ?kebun ex:buktiDari ?g . }]]'],
    },
    {
      jenis: 'cerita', judul: 'Laporan dampak terkirim',
      dialog: [
        { siapa: 'ratna', teks: 'Dalam beberapa menit: dua desa terdampak dengan 4.150 penduduk, dua kebun kopi terendam, dan triple peringatan yang menyimpan **bukti** genangan dan citra sumbernya.' },
        { siapa: 'dika', teks: 'Dan karena ada [[prov:wasDerivedFrom]], kalau ada yang bertanya "dari mana datanya?", kita bisa tunjukkan citra Sentinel-1 tanggal 28 November.' },
        { siapa: 'kamu', teks: 'Kebun Sari terendam dan dia penerima bantuan, jadi bisa diprioritaskan. Kebun Wati turun NDVI-nya tapi tidak tergenang, jadi perlu dicek lapangan, mungkin sedang peremajaan.' },
        { siapa: 'ratna', teks: 'Itulah inti knowledge graph untuk observasi bumi: **citra satelit + lokasi + data sosial + asal-usul**, dijawab dalam satu bahasa kueri. Pola yang sama dipakai untuk kebakaran hutan, kekeringan, deteksi sawit, atau pemantauan sensus.' },
        { siapa: 'narator', teks: '**Bab selesai.** Coba terapkan pola ini pada data Earth Engine atau hasil deteksi objekmu sendiri: ekspor hasilnya per fitur, ubah ke Turtle dengan rdflib, lalu tanya dengan GeoSPARQL. 🛰️' },
      ],
    },
  ],
};

export default [L25, L26, L27, L28];
