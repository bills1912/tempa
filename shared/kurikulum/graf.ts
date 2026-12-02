/**
 * Jalur "Graph database & KG" (bahasa SPARQL) — kurikulum bertier, tier 1–5.
 * Data graf ditulis dalam Turtle di `setup`; hasil kueri pengguna dibandingkan dengan `ref`
 * oleh mesin RDF milik Tempa (shared/rdf) di worker (src/lib/sparqlWorker.ts).
 * Urutan baris ikut diperiksa bila `ref` memakai ORDER BY. `sqlChecks` = pola wajib (regex) pada kueri.
 */
import type { Tantangan } from './tipe.ts';
import { GRID } from '../akademi/rdf-7.ts';
import { BANJIR_LENGKAP } from '../akademi/rdf-7.ts';
import { WILAYAH } from '../akademi/rdf-6.ts';

const PX = `@prefix ex: <http://lontar.desa/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .`;
const QX = `PREFIX ex: <http://lontar.desa/>
PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>`;
const QG = `${QX}
PREFIX geo: <http://www.opengis.net/ont/geosparql#>
PREFIX geof: <http://www.opengis.net/def/function/geosparql/>
PREFIX uom: <http://www.opengis.net/def/uom/OGC/1.0/>`;

/** Rantai pasok kopi Tapanuli: petani → pengepul → eksportir. */
const kirim = (id: string, dari: string, ke: string, kg: number, harga: number, tgl: string, mutu: string) =>
  `ex:${id} a ex:Pengiriman ; ex:dari ex:${dari} ; ex:ke ex:${ke} ; ex:kg ${kg} ; ex:hargaPerKg ${harga} ; ex:tanggal "${tgl}"^^xsd:date ; ex:mutu "${mutu}" .`;
const RANTAI = `${PX}

ex:Tono a ex:Petani ; ex:nama "Tono" ; ex:desa ex:Sigama ; ex:sertifikasi "Organik" .
ex:Rini a ex:Petani ; ex:nama "Rini" ; ex:desa ex:Sigama ; ex:sertifikasi "Fair Trade" .
ex:Wati a ex:Petani ; ex:nama "Wati" ; ex:desa ex:Lontar .
ex:Agus a ex:Petani ; ex:nama "Agus" ; ex:desa ex:Lontar .
ex:Lina a ex:Petani ; ex:nama "Lina" ; ex:desa ex:Sigama .
ex:CVBarumun a ex:Pengepul ; ex:nama "CV Barumun" .
ex:UDSipirok a ex:Pengepul ; ex:nama "UD Sipirok" .
ex:PTKopiNusa a ex:Eksportir ; ex:nama "PT Kopi Nusa" .
ex:PTAroma a ex:Eksportir ; ex:nama "PT Aroma Toba" .

${kirim('K01', 'Tono', 'CVBarumun', 420, 62000, '2026-10-03', 'A')}
${kirim('K02', 'Rini', 'CVBarumun', 610, 65000, '2026-10-05', 'A')}
${kirim('K03', 'Wati', 'UDSipirok', 180, 54000, '2026-10-06', 'B')}
${kirim('K04', 'Agus', 'UDSipirok', 350, 51000, '2026-10-08', 'C')}
${kirim('K05', 'Lina', 'CVBarumun', 240, 58000, '2026-10-09', 'B')}
${kirim('K06', 'Tono', 'UDSipirok', 150, 60000, '2026-10-12', 'A')}
${kirim('K07', 'CVBarumun', 'PTKopiNusa', 1100, 78000, '2026-10-15', 'A')}
${kirim('K08', 'UDSipirok', 'PTAroma', 500, 70000, '2026-10-18', 'B')}
${kirim('K09', 'Agus', 'CVBarumun', 90, 50000, '2026-10-20', 'C')}`;

/** Struktur organisasi kantor statistik (melapor ke atasan). */
const ORG = `${PX}

ex:Kepala a ex:Pegawai ; ex:nama "Ibu Kepala" .
ex:KabagUmum a ex:Pegawai ; ex:nama "Pak Rahmat" ; ex:melaporKe ex:Kepala .
ex:KetuaSosial a ex:Pegawai ; ex:nama "Bu Nadia" ; ex:melaporKe ex:Kepala .
ex:KetuaProduksi a ex:Pegawai ; ex:nama "Pak Fajar" ; ex:melaporKe ex:Kepala .
ex:Dimas a ex:Pegawai ; ex:nama "Dimas" ; ex:melaporKe ex:KetuaSosial .
ex:Ayu a ex:Pegawai ; ex:nama "Ayu" ; ex:melaporKe ex:KetuaSosial .
ex:Hendra a ex:Pegawai ; ex:nama "Hendra" ; ex:melaporKe ex:Dimas .
ex:Putri a ex:Pegawai ; ex:nama "Putri" ; ex:melaporKe ex:Dimas .
ex:Yogi a ex:Pegawai ; ex:nama "Yogi" ; ex:melaporKe ex:KetuaProduksi .
ex:Sinta a ex:Pegawai ; ex:nama "Sinta" ; ex:melaporKe ex:KabagUmum .`;

/** Ontologi kegiatan statistik (RDFS) + data kegiatan. */
const KEGIATAN = `${PX}
@prefix rdfs: <http://www.w3.org/2000/01/rdf-schema#> .

ex:Sensus rdfs:subClassOf ex:KegiatanStatistik .
ex:Survei rdfs:subClassOf ex:KegiatanStatistik .
ex:SurveiRumahTangga rdfs:subClassOf ex:Survei .
ex:SurveiUsaha rdfs:subClassOf ex:Survei .
ex:penanggungJawab rdfs:domain ex:KegiatanStatistik ; rdfs:range ex:Pegawai .
ex:memakaiKerangka rdfs:range ex:KerangkaSampel .

ex:SE2026 a ex:Sensus ; ex:nama "Sensus Ekonomi 2026" ; ex:penanggungJawab ex:Fajar .
ex:Susenas a ex:SurveiRumahTangga ; ex:nama "Susenas Maret" ; ex:penanggungJawab ex:Nadia ; ex:memakaiKerangka ex:KSWilayah .
ex:Sakernas a ex:SurveiRumahTangga ; ex:nama "Sakernas Agustus" ; ex:penanggungJawab ex:Nadia ; ex:memakaiKerangka ex:KSWilayah .
ex:SKB a ex:SurveiUsaha ; ex:nama "Survei Kegiatan Bisnis" ; ex:penanggungJawab ex:Fajar ; ex:memakaiKerangka ex:DirektoriUsaha .
ex:Ubinan ex:nama "Survei Ubinan Padi" ; ex:penanggungJawab ex:Rahmat .
ex:Fajar ex:nama "Pak Fajar" . ex:Nadia ex:nama "Bu Nadia" . ex:Rahmat ex:nama "Pak Rahmat" .`;

const graf = (m: Omit<Tantangan, 'lang' | 'track'>): Tantangan => ({ lang: 'sparql', track: 'graf', ...m });

const GRAF: Tantangan[] = [
  /* ---------------- Tier 1 ---------------- */
  graf({
    id: 'g1-rantai-pasok', tier: 1, minutes: 12,
    title: 'Rantai pasok: siapa menjual ke siapa',
    kasus: 'Koperasi ingin daftar transaksi petani ke pengepul untuk audit ketertelusuran (traceability) kopi.',
    brief: ['Setiap [[ex:Pengiriman]] punya [[ex:dari]], [[ex:ke]], [[ex:kg]], dan lainnya. Petani bertipe [[ex:Petani]], pengepul bertipe [[ex:Pengepul]].', 'Tampilkan 3 kolom: **nama petani**, **nama pengepul**, dan **kg**, hanya untuk pengiriman dari petani ke pengepul. Urutkan dari **kg terbesar**.'],
    konsep: ['Pola join: variabel yang sama menyambung beberapa triple ([[?k ex:dari ?p . ?p ex:nama ?nama .]]).', 'Filter tipe dengan [[?p a ex:Petani]] agar pengiriman pengepul → eksportir tidak ikut.', '[[ORDER BY DESC(?kg)]] mengurutkan menurun.'],
    standar: ['Hanya relasi petani → pengepul', 'Nama, bukan IRI', 'Urutan deterministik'],
    hints: ['?k a ex:Pengiriman ; ex:dari ?p ; ex:ke ?g ; ex:kg ?kg .', '?p a ex:Petani ; ex:nama ?petani . ?g a ex:Pengepul ; ex:nama ?pengepul .', 'ORDER BY DESC(?kg)'],
    setup: RANTAI,
    starter: `${QX}

SELECT ?petani ?pengepul ?kg
WHERE {
  ?k a ex:Pengiriman ; ex:dari ?p ; ex:ke ?g ; ex:kg ?kg .
}
`,
    ref: `${QX}
SELECT ?petani ?pengepul ?kg
WHERE {
  ?k a ex:Pengiriman ; ex:dari ?p ; ex:ke ?g ; ex:kg ?kg .
  ?p a ex:Petani ; ex:nama ?petani .
  ?g a ex:Pengepul ; ex:nama ?pengepul .
}
ORDER BY DESC(?kg)`,
  }),
  graf({
    id: 'g1-sertifikasi', tier: 1, minutes: 12,
    title: 'Petani Sigama & status sertifikasinya',
    kasus: 'Eksportir menanyakan petani Desa Sigama mana yang sudah bersertifikat. Petani tanpa sertifikasi tetap harus muncul.',
    brief: ['Tampilkan **nama** dan **sertifikasi** setiap petani yang [[ex:desa ex:Sigama]]. Bila tidak ada sertifikasi, kolomnya kosong.', 'Urutkan berdasarkan nama.'],
    konsep: ['[[OPTIONAL { ... }]] mempertahankan baris walau pola di dalamnya tidak cocok (left join).', 'Asumsi dunia terbuka: tidak tercatat ≠ pasti tidak bersertifikat.'],
    standar: ['Petani tanpa sertifikasi tetap tampil', 'Hanya Desa Sigama'],
    hints: ['?p a ex:Petani ; ex:desa ex:Sigama ; ex:nama ?nama .', 'OPTIONAL { ?p ex:sertifikasi ?s }'],
    setup: RANTAI,
    starter: `${QX}

SELECT ?nama ?sertifikasi
WHERE {
  ?p a ex:Petani ; ex:nama ?nama ; ex:sertifikasi ?sertifikasi .
}
ORDER BY ?nama
`,
    ref: `${QX}
SELECT ?nama ?sertifikasi
WHERE {
  ?p a ex:Petani ; ex:desa ex:Sigama ; ex:nama ?nama .
  OPTIONAL { ?p ex:sertifikasi ?sertifikasi }
}
ORDER BY ?nama`,
    sqlChecks: [{ name: 'Memakai OPTIONAL', re: '\\bOPTIONAL\\b' }],
  }),

  /* ---------------- Tier 2 ---------------- */
  graf({
    id: 'g2-nilai-pengepul', tier: 2, minutes: 18,
    title: 'Nilai transaksi per pengepul',
    kasus: 'Dinas perdagangan memantau konsentrasi pembelian: pengepul mana yang menyerap kopi petani bernilai di atas Rp30 juta.',
    brief: ['Hitung **total nilai** (kg × hargaPerKg) pembelian setiap pengepul **dari petani**.', 'Tampilkan **nama pengepul** dan **total**, hanya yang total-nya **> 30.000.000**, urut dari total terbesar.'],
    konsep: ['Agregat boleh membungkus ekspresi: [[SUM(?kg * ?harga)]].', '[[HAVING]] menyaring kelompok setelah agregasi, sedangkan FILTER menyaring baris sebelum agregasi.'],
    standar: ['Hanya transaksi dari petani', 'HAVING untuk ambang', 'Urut menurun'],
    hints: ['?k ex:dari ?p ; ex:ke ?g ; ex:kg ?kg ; ex:hargaPerKg ?h . ?p a ex:Petani . ?g ex:nama ?pengepul .', 'SELECT ?pengepul (SUM(?kg * ?h) AS ?total) … GROUP BY ?pengepul', 'HAVING (SUM(?kg * ?h) > 30000000) ORDER BY DESC(?total)'],
    setup: RANTAI,
    starter: `${QX}

SELECT ?pengepul (SUM(?kg) AS ?total)
WHERE {
  ?k ex:ke ?g ; ex:kg ?kg .
  ?g ex:nama ?pengepul .
}
GROUP BY ?pengepul
`,
    ref: `${QX}
SELECT ?pengepul (SUM(?kg * ?h) AS ?total)
WHERE {
  ?k ex:dari ?p ; ex:ke ?g ; ex:kg ?kg ; ex:hargaPerKg ?h .
  ?p a ex:Petani .
  ?g a ex:Pengepul ; ex:nama ?pengepul .
}
GROUP BY ?pengepul
HAVING (SUM(?kg * ?h) > 30000000)
ORDER BY DESC(?total)`,
    sqlChecks: [{ name: 'Memakai HAVING', re: '\\bHAVING\\b' }],
  }),
  graf({
    id: 'g2-hierarki', tier: 2, minutes: 15,
    title: 'Semua bawahan Ketua Tim Sosial',
    kasus: 'HR ingin mengirim undangan pelatihan ke seluruh pegawai di bawah Bu Nadia, baik bawahan langsung maupun bawahan dari bawahannya.',
    brief: ['Relasi [[ex:melaporKe]] menunjuk atasan langsung. Bu Nadia adalah [[ex:KetuaSosial]].', 'Tampilkan **nama** semua pegawai yang (langsung atau tidak langsung) melapor ke [[ex:KetuaSosial]], urut nama.'],
    konsep: ['Property path [[ex:melaporKe+]] menelusuri satu tingkat atau lebih.', 'Bandingkan dengan SQL: perlu WITH RECURSIVE untuk hal yang sama.'],
    standar: ['Kedalaman berapa pun', 'Tanpa menyebut nama satu per satu'],
    hints: ['?p ex:melaporKe+ ex:KetuaSosial ; ex:nama ?nama .'],
    setup: ORG,
    starter: `${QX}

SELECT ?nama
WHERE {
  ?p ex:melaporKe ex:KetuaSosial ; ex:nama ?nama .
}
ORDER BY ?nama
`,
    ref: `${QX}
SELECT ?nama WHERE { ?p ex:melaporKe+ ex:KetuaSosial ; ex:nama ?nama . } ORDER BY ?nama`,
    sqlChecks: [{ name: 'Memakai property path melaporKe+ atau *', re: 'melaporKe\\s*[+*]' }],
  }),

  /* ---------------- Tier 3 ---------------- */
  graf({
    id: 'g3-lineage', tier: 3, minutes: 22,
    title: 'Lineage: petani → eksportir',
    kasus: 'Regulasi bebas deforestasi (EUDR) menuntut eksportir menunjukkan petani asal setiap lot kopi. Bentuk relasi turunan langsung dari petani ke eksportir.',
    brief: ['Seorang petani **memasok** eksportir E bila ia mengirim ke pengepul G, dan G mengirim ke E.', 'Dengan [[CONSTRUCT]], bentuk triple [[?petani ex:memasokKe ?eksportir]] untuk setiap pasangan (tanpa duplikat).'],
    konsep: ['CONSTRUCT membuat graf baru dari pola, cocok untuk materialisasi relasi turunan.', 'Dua langkah pengiriman disambung lewat variabel pengepul yang sama.'],
    standar: ['Hanya petani asal', 'Relasi dua lompatan', 'Hasil berupa graf'],
    hints: ['?k1 ex:dari ?p ; ex:ke ?g . ?p a ex:Petani .', '?k2 ex:dari ?g ; ex:ke ?e . ?e a ex:Eksportir .', 'CONSTRUCT { ?p ex:memasokKe ?e . } WHERE { … }'],
    setup: RANTAI,
    starter: `${QX}

CONSTRUCT {

}
WHERE {

}
`,
    ref: `${QX}
CONSTRUCT { ?p ex:memasokKe ?e . }
WHERE {
  ?k1 ex:dari ?p ; ex:ke ?g . ?p a ex:Petani .
  ?k2 ex:dari ?g ; ex:ke ?e . ?e a ex:Eksportir .
}`,
  }),
  graf({
    id: 'g3-ontologi', tier: 3, minutes: 20, inferensi: true,
    title: 'Ontologi kegiatan statistik (inferensi RDFS)',
    kasus: 'Katalog kegiatan statistik memakai ontologi RDFS. Sebagian kegiatan hanya dicatat sebagai subkelas, sebagian bahkan tanpa tipe — inferensi harus menemukan semuanya.',
    brief: ['Inferensi RDFS **aktif** (subClassOf, domain, range).', 'Tampilkan **nama** semua [[ex:KegiatanStatistik]] beserta **nama penanggung jawab**-nya, urut nama kegiatan.'],
    konsep: ['subClassOf transitif: SurveiRumahTangga ⊂ Survei ⊂ KegiatanStatistik.', '[[rdfs:domain]] menyimpulkan tipe subjek: Ubinan punya penanggungJawab → ia KegiatanStatistik.'],
    standar: ['Satu pola tipe saja, biarkan inferensi bekerja', 'Nama, bukan IRI'],
    hints: ['?k a ex:KegiatanStatistik ; ex:nama ?kegiatan ; ex:penanggungJawab ?pj . ?pj ex:nama ?nama .'],
    setup: KEGIATAN,
    starter: `${QX}

SELECT ?kegiatan ?pj
WHERE {
  ?k a ex:Survei ; ex:nama ?kegiatan .
}
ORDER BY ?kegiatan
`,
    ref: `${QX}
SELECT ?kegiatan ?pj
WHERE {
  ?k a ex:KegiatanStatistik ; ex:nama ?kegiatan ; ex:penanggungJawab ?orang .
  ?orang ex:nama ?pj .
}
ORDER BY ?kegiatan`,
  }),

  /* ---------------- Tier 4 ---------------- */
  graf({
    id: 'g4-koreksi-mutu', tier: 4, minutes: 25,
    title: 'Koreksi massal: tolak lot mutu C',
    kasus: 'Pengendali mutu memutuskan semua pengiriman bermutu "C" ditolak. Data harus diperbarui di graf: mutu lama diganti status penolakan.',
    brief: ['Untuk setiap pengiriman dengan [[ex:mutu "C"]]: **hapus** triple mutunya dan **tambahkan** [[ex:status ex:Ditolak]].', 'Gunakan satu perintah [[DELETE { … } INSERT { … } WHERE { … }]].'],
    konsep: ['SPARQL Update: DELETE/INSERT WHERE mengubah banyak triple sekaligus berdasarkan pola.', 'Variabel di WHERE dipakai bersama oleh templat DELETE dan INSERT.'],
    standar: ['Satu perintah atomik', 'Hanya lot mutu C', 'Tidak menghapus data lain'],
    hints: ['WHERE { ?k ex:mutu "C" }', 'DELETE { ?k ex:mutu "C" } INSERT { ?k ex:status ex:Ditolak }'],
    setup: RANTAI,
    starter: `${QX}

SELECT ?k WHERE { ?k ex:mutu "C" }
`,
    ref: `${QX}
DELETE { ?k ex:mutu "C" }
INSERT { ?k ex:status ex:Ditolak }
WHERE { ?k ex:mutu "C" }`,
    sqlChecks: [{ name: 'Memakai DELETE … INSERT … WHERE', re: 'DELETE[\\s\\S]*INSERT[\\s\\S]*WHERE' }],
  }),
  graf({
    id: 'g4-kebun-desa', tier: 4, minutes: 25,
    title: 'Spatial join: kebun per desa',
    kasus: 'Data kebun hanya berupa titik GPS tanpa kolom desa. Dinas pertanian butuh jumlah kebun per desa dari batas poligon.',
    brief: ['Kebun ([[ex:Kebun]]) dan desa ([[ex:Desa]]) punya geometri lewat [[geo:hasGeometry/geo:asWKT]].', 'Hitung **jumlah kebun di dalam poligon** tiap desa. Tampilkan **nama desa** dan **jumlah**, urut jumlah **terbanyak**, lalu nama desa.'],
    konsep: ['Spatial join = join dengan predikat topologi [[geof:sfWithin]], bukan kesamaan nilai.', 'Hasil spatial join bisa langsung diagregasi.'],
    standar: ['Topologi, bukan atribut', 'Urutan deterministik (ada seri)'],
    hints: ['?kb a ex:Kebun ; geo:hasGeometry/geo:asWKT ?titik . ?d a ex:Desa ; ex:nama ?desa ; geo:hasGeometry/geo:asWKT ?batas .', 'FILTER(geof:sfWithin(?titik, ?batas))', 'GROUP BY ?desa ORDER BY DESC(?jumlah) ?desa'],
    setup: WILAYAH,
    starter: `${QG}

SELECT ?desa (COUNT(?kb) AS ?jumlah)
WHERE {
  ?kb a ex:Kebun ; geo:hasGeometry/geo:asWKT ?titik .
  ?d a ex:Desa ; ex:nama ?desa ; geo:hasGeometry/geo:asWKT ?batas .
}
GROUP BY ?desa
`,
    ref: `${QG}
SELECT ?desa (COUNT(?kb) AS ?jumlah)
WHERE {
  ?kb a ex:Kebun ; geo:hasGeometry/geo:asWKT ?titik .
  ?d a ex:Desa ; ex:nama ?desa ; geo:hasGeometry/geo:asWKT ?batas .
  FILTER(geof:sfWithin(?titik, ?batas))
}
GROUP BY ?desa
ORDER BY DESC(?jumlah) ?desa`,
    sqlChecks: [{ name: 'Memakai geof:sfWithin / sfContains', re: 'geof:sf(Within|Contains)' }],
  }),

  /* ---------------- Tier 5 ---------------- */
  graf({
    id: 'g5-deforestasi', tier: 5, minutes: 35,
    title: 'Laju kehilangan hutan per kecamatan',
    kasus: 'Hasil klasifikasi citra 2021 vs 2025 (sel grid 1 km) dimuat sebagai graf. Pemerintah butuh indikator persentase hutan 2021 yang hilang per kecamatan.',
    brief: ['Untuk setiap kecamatan, hitung: **hutan** = jumlah sel [[ex:tutupan2021 ex:Hutan]], **hilang** = sel hutan 2021 yang **bukan** hutan pada 2025, dan **persen** = ROUND(100 × hilang / hutan).', 'Tampilkan **kecamatan, hutan, hilang, persen**, urut persen **tertinggi**.'],
    konsep: ['Agregat bersyarat: [[SUM(IF(?b != ex:Hutan, 1, 0))]] menghitung sebagian baris dalam satu kelompok.', 'Ekspresi agregat bisa dipakai lagi di proyeksi: [[(ROUND(100 * SUM(...) / COUNT(...)) AS ?persen)]].'],
    standar: ['Satu kueri, tanpa subkueri', 'Agregat bersyarat', 'Urutan menurun'],
    hints: ['?sel ex:kecamatan ?kec ; ex:tutupan2021 ex:Hutan ; ex:tutupan2025 ?b .', '(COUNT(?sel) AS ?hutan) (SUM(IF(?b != ex:Hutan, 1, 0)) AS ?hilang)', '(ROUND(100 * SUM(IF(?b != ex:Hutan, 1, 0)) / COUNT(?sel)) AS ?persen) … GROUP BY ?kec ORDER BY DESC(?persen)'],
    setup: GRID,
    starter: `${QX}

SELECT ?kec (COUNT(?sel) AS ?hutan)
WHERE {
  ?sel ex:kecamatan ?kec ; ex:tutupan2021 ex:Hutan .
}
GROUP BY ?kec
`,
    ref: `${QX}
SELECT ?kec (COUNT(?sel) AS ?hutan) (SUM(IF(?b != ex:Hutan, 1, 0)) AS ?hilang) (ROUND(100 * SUM(IF(?b != ex:Hutan, 1, 0)) / COUNT(?sel)) AS ?persen)
WHERE {
  ?sel ex:kecamatan ?kec ; ex:tutupan2021 ex:Hutan ; ex:tutupan2025 ?b .
}
GROUP BY ?kec
ORDER BY DESC(?persen)`,
    sqlChecks: [{ name: 'Agregat bersyarat dengan IF', re: '\\bIF\\s*\\(' }],
  }),
  graf({
    id: 'g5-dampak-banjir', tier: 5, minutes: 35,
    title: 'Matriks dampak banjir per desa',
    kasus: 'Genangan dari citra Sentinel-1 sudah ada di graf. BPBD butuh tabel dampak per desa: penduduk, dan berapa kebun di desa itu yang terendam.',
    brief: ['Desa terdampak = poligon desa **bersinggungan** dengan genangan. Kebun terendam = titik kebun **di dalam** genangan **dan** di dalam desa tersebut.', 'Tampilkan **nama desa, penduduk, kebunTerendam** (desa terdampak tanpa kebun terendam tetap tampil dengan 0). Urut nama desa.'],
    konsep: ['OPTIONAL + COUNT: [[COUNT(?kb)]] hanya menghitung yang terikat, sehingga desa tanpa kebun bernilai 0.', 'FILTER di dalam OPTIONAL membatasi pasangan tanpa membuang baris desa.'],
    standar: ['Topologi intersects vs within dibedakan', 'Desa tanpa kebun bernilai 0', 'Satu kueri'],
    hints: ['?g a ex:Genangan ; geo:hasGeometry/geo:asWKT ?air . ?d a ex:Desa ; ex:nama ?desa ; ex:penduduk ?jiwa ; geo:hasGeometry/geo:asWKT ?batas . FILTER(geof:sfIntersects(?batas, ?air))', 'OPTIONAL { ?kb a ex:Kebun ; geo:hasGeometry/geo:asWKT ?t . FILTER(geof:sfWithin(?t, ?air) && geof:sfWithin(?t, ?batas)) }', 'SELECT ?desa ?jiwa (COUNT(?kb) AS ?kebunTerendam) … GROUP BY ?desa ?jiwa ORDER BY ?desa'],
    setup: BANJIR_LENGKAP,
    starter: `${QG}

SELECT ?desa ?jiwa
WHERE {
  ?d a ex:Desa ; ex:nama ?desa ; ex:penduduk ?jiwa .
}
ORDER BY ?desa
`,
    ref: `${QG}
SELECT ?desa ?jiwa (COUNT(?kb) AS ?kebunTerendam)
WHERE {
  ?g a ex:Genangan ; geo:hasGeometry/geo:asWKT ?air .
  ?d a ex:Desa ; ex:nama ?desa ; ex:penduduk ?jiwa ; geo:hasGeometry/geo:asWKT ?batas .
  FILTER(geof:sfIntersects(?batas, ?air))
  OPTIONAL { ?kb a ex:Kebun ; geo:hasGeometry/geo:asWKT ?t . FILTER(geof:sfWithin(?t, ?air) && geof:sfWithin(?t, ?batas)) }
}
GROUP BY ?desa ?jiwa
ORDER BY ?desa`,
    sqlChecks: [{ name: 'Memakai geof:sfIntersects untuk desa', re: 'geof:sfIntersects' }, { name: 'Memakai OPTIONAL', re: '\\bOPTIONAL\\b' }],
  }),
];

export default GRAF;
