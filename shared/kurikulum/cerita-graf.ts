/** Saga Mode Cerita "Benang Merah Koperasi" — investigasi dana koperasi dengan graph database (SPARQL + GeoSPARQL). */
import type { Tantangan } from './tipe.ts';
import { kisah } from './cerita-alat.ts';

const PX = `@prefix ex: <http://lontar.desa/> .
@prefix xsd: <http://www.w3.org/2001/XMLSchema#> .
@prefix geo: <http://www.opengis.net/ont/geosparql#> .`;
const QX = `PREFIX ex: <http://lontar.desa/>
PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>`;
const QG = `${QX}
PREFIX geo: <http://www.opengis.net/ont/geosparql#>
PREFIX geof: <http://www.opengis.net/def/function/geosparql/>
PREFIX uom: <http://www.opengis.net/def/uom/OGC/1.0/>`;

const tf = (id: string, ke: string, jumlah: number, tgl: string, ket: string) =>
  `ex:${id} a ex:Transfer ; ex:dari ex:KasKoperasi ; ex:ke ex:${ke} ; ex:jumlah ${jumlah} ; ex:tanggal "${tgl}"^^xsd:date ; ex:keterangan "${ket}" .`;
const tarik = (id: string, oleh: string, atm: string, jumlah: number, tgl: string) =>
  `ex:${id} a ex:Penarikan ; ex:oleh ex:${oleh} ; ex:atm ex:${atm} ; ex:jumlah ${jumlah} ; ex:tanggal "${tgl}"^^xsd:date .`;
const titik = (x: number, y: number) => `geo:hasGeometry [ geo:asWKT "POINT(${x} ${y})"^^geo:wktLiteral ]`;

/** Knowledge graph koperasi: anggota, relasi kenal, perusahaan & pemiliknya, transfer kas, penarikan ATM. */
const KOPERASI = `${PX}

ex:KasKoperasi a ex:Rekening ; ex:nama "Kas Koperasi Tani Barumun" .

# --- anggota & pengurus ---
ex:Sihombing a ex:Anggota ; ex:nama "Pak Sihombing" ; ex:jabatan "Ketua" ; ex:kenal ex:Rudi .
ex:Marlina a ex:Anggota ; ex:nama "Marlina" ; ex:jabatan "Bendahara" ; ex:kenal ex:Dedi ; ${titik(99.640, 1.398)} .
ex:Rudi a ex:Anggota ; ex:nama "Rudi" ; ex:jabatan "Sekretaris" ; ex:kenal ex:Tiur .
ex:Dedi a ex:Anggota ; ex:nama "Dedi" ; ex:kenal ex:Arman , ex:Lestari .
ex:Arman a ex:Anggota ; ex:nama "Arman" ; ex:kenal ex:Ucok .
ex:Tiur a ex:Anggota ; ex:nama "Tiur" .
ex:Lestari a ex:Anggota ; ex:nama "Lestari" .
ex:Ucok a ex:Anggota ; ex:nama "Ucok" .
ex:Hasibuan a ex:Orang ; ex:nama "Pak Hasibuan" .

# --- perusahaan & kepemilikan berlapis ---
ex:CVMaju a ex:Perusahaan ; ex:nama "CV Maju Bersama" ; ex:dimilikiOleh ex:PTSentosa .
ex:PTSentosa a ex:Perusahaan ; ex:nama "PT Sentosa Abadi" ; ex:dimilikiOleh ex:Arman .
ex:UDTani a ex:Perusahaan ; ex:nama "UD Tani Jaya" ; ex:dimilikiOleh ex:Tiur .
ex:TokoSaprodi a ex:Perusahaan ; ex:nama "Toko Saprodi Gunung Tua" ; ex:dimilikiOleh ex:Hasibuan .

# --- transfer dari kas koperasi ---
${tf('T01', 'CVMaju', 25000000, '2026-10-02', 'pembelian pupuk')}
${tf('T02', 'TokoSaprodi', 40000000, '2026-10-04', 'pembelian bibit')}
${tf('T03', 'CVMaju', 30000000, '2026-10-09', 'pembelian pupuk')}
${tf('T04', 'UDTani', 12000000, '2026-10-11', 'sewa alat')}
${tf('T05', 'Marlina', 2000000, '2026-10-12', 'honor bendahara')}
${tf('T06', 'CVMaju', 18000000, '2026-10-15', 'pembelian pupuk')}

# --- ATM & penarikan tunai ---
ex:ATM_Pasar a ex:ATM ; ex:nama "ATM Pasar Gunung Tua" ; ${titik(99.646, 1.401)} .
ex:ATM_Terminal a ex:ATM ; ex:nama "ATM Terminal" ; ${titik(99.655, 1.392)} .
ex:ATM_Kota a ex:ATM ; ex:nama "ATM Pusat Kota" ; ${titik(99.700, 1.380)} .
${tarik('P01', 'Arman', 'ATM_Pasar', 10000000, '2026-10-16')}
${tarik('P02', 'Arman', 'ATM_Pasar', 10000000, '2026-10-19')}
${tarik('P03', 'Tiur', 'ATM_Terminal', 5000000, '2026-10-14')}
${tarik('P04', 'Arman', 'ATM_Kota', 8000000, '2026-10-22')}
${tarik('P05', 'Tiur', 'ATM_Pasar', 4000000, '2026-11-02')}
${tarik('P06', 'Dedi', 'ATM_Pasar', 2000000, '2026-10-17')}`;

const KISAH_GRAF: Tantangan[] = [
  kisah({
    id: 'bm-1-pengurus', lang: 'sparql', track: 'graf', kesulitan: 1, minutes: 8,
    title: 'Siapa pengurus koperasi?',
    cerita: {
      kisah: 'graf', bab: 1, gaya: 'lanjutkan',
      pembuka: 'Rp127 juta dana Koperasi Tani Barumun lenyap dalam sebulan. Auditor Inspektorat, Kak Sinta, memanggilmu ke ruang rapat koperasi yang kini penuh berkas.\n\nKak Sinta: "Semua data koperasi sudah kami ubah jadi knowledge graph: anggota, perusahaan rekanan, transfer, sampai penarikan ATM. Mulai dari yang dasar dulu: siapa saja **pengurus**-nya? Kuerinya hampir jadi, tinggal satu pola yang hilang."',
      penutup: 'Tiga nama tertempel di papan: Ketua, Bendahara, Sekretaris. Kak Sinta melingkari nama Marlina, bendahara yang memegang buku kas. "Bukan berarti dia pelakunya. Tapi semua aliran uang lewat tangannya. Kita telusuri lingkarannya."',
    },
    kasus: 'Pola triple dasar: memilih anggota yang punya atribut jabatan.',
    brief: ['Setiap anggota bertipe [[ex:Anggota]] dengan [[ex:nama]]. Pengurus punya [[ex:jabatan]].', 'Lengkapi kueri agar menampilkan **nama** dan **jabatan** setiap pengurus, urut berdasarkan jabatan.'],
    konsep: ['Satu pola triple = satu baris fakta yang dicocokkan; variabel [[?jabatan]] diisi mesin.', 'Anggota tanpa [[ex:jabatan]] otomatis tidak muncul karena polanya tidak cocok.'],
    standar: ['Hanya pengurus', 'Dua kolom: nama, jabatan'],
    hints: ['Tambahkan pola [[ex:jabatan ?jabatan]] pada subjek ?a.'],
    setup: KOPERASI,
    starter: `${QX}

SELECT ?nama ?jabatan
WHERE {
  ?a a ex:Anggota ;
     ex:nama ?nama .
  # TODO: ambil jabatan pengurus
}
ORDER BY ?jabatan
`,
    ref: `${QX}
SELECT ?nama ?jabatan
WHERE {
  ?a a ex:Anggota ;
     ex:nama ?nama ;
     ex:jabatan ?jabatan .
}
ORDER BY ?jabatan`,
  }),
  kisah({
    id: 'bm-2-lingkar', lang: 'sparql', track: 'graf', kesulitan: 2, minutes: 12,
    title: 'Lingkar kenalan bendahara',
    cerita: {
      kisah: 'graf', bab: 2, gaya: 'teka-teki',
      pembuka: 'Kak Sinta menyalakan proyektor. "Pelaku penggelapan jarang bekerja sendiri. Biasanya ada kenalan, lalu kenalan dari kenalan."\n\nTelusuri semua orang yang bisa dicapai dari **Marlina** lewat satu atau lebih relasi [[ex:kenal]]. Berapa pun jauhnya rantai itu.',
      penutup: 'Empat nama muncul: Dedi, Arman, Lestari, Ucok. Di SQL, kamu butuh WITH RECURSIVE. Di graf, cukup satu tanda +. "Arman…" gumam Kak Sinta. "Nama itu juga ada di akta salah satu perusahaan rekanan."',
    },
    kasus: 'Property path untuk penelusuran rantai relasi sedalam apa pun.',
    brief: ['Relasi [[ex:kenal]] berarah: subjek kenal objek.', 'Tampilkan **nama** semua orang yang dapat dicapai dari [[ex:Marlina]] lewat satu atau lebih [[ex:kenal]], urut nama, tanpa duplikat.'],
    konsep: ['[[ex:kenal+]]: satu lompatan atau lebih. [[ex:kenal*]] termasuk dirinya sendiri (nol lompatan).', '[[SELECT DISTINCT]] menghapus nama yang tercapai lewat beberapa jalur.'],
    standar: ['Kedalaman berapa pun', 'Tanpa duplikat'],
    hints: ['ex:Marlina ex:kenal+ ?x .', '?x ex:nama ?nama .'],
    setup: KOPERASI,
    starter: `${QX}

SELECT ?nama
WHERE {
  ex:Marlina ex:kenal ?x .
  ?x ex:nama ?nama .
}
ORDER BY ?nama
`,
    ref: `${QX}
SELECT DISTINCT ?nama
WHERE {
  ex:Marlina ex:kenal+ ?x .
  ?x ex:nama ?nama .
}
ORDER BY ?nama`,
    sqlChecks: [{ name: 'Memakai property path ex:kenal+ (atau *)', re: 'kenal\\s*[+*]' }],
  }),
  kisah({
    id: 'bm-3-aliran', lang: 'sparql', track: 'graf', kesulitan: 2, minutes: 14,
    title: 'Ke mana kas mengalir?',
    cerita: {
      kisah: 'graf', bab: 3, gaya: 'debug',
      pembuka: 'Staf magang inspektorat sudah menulis kueri rekap transfer kas, tapi hasilnya kacau: setiap transfer muncul terpisah, nama penerima malah tidak terhubung dengan transfernya, dan ambang Rp20 juta tidak diterapkan.\n\nKak Sinta: "Perbaiki kuerinya. Aku butuh total transfer kas per penerima yang di atas 20 juta, terbesar di atas."',
      penutup: 'CV Maju Bersama menerima Rp73 juta dalam tiga kali "pembelian pupuk", padahal gudang koperasi tidak pernah menerima pupuk sebanyak itu. Toko Saprodi tercatat Rp40 juta, tetapi ada nota bibit yang sah. Benang merah mengarah ke CV Maju.',
    },
    kasus: 'Debug kueri agregat: variabel join yang salah, GROUP BY, dan HAVING.',
    brief: ['Transfer kas: [[?t a ex:Transfer ; ex:dari ex:KasKoperasi ; ex:ke ?penerima ; ex:jumlah ?j]].', 'Tampilkan **nama penerima** dan **total** transfer, hanya yang total **> 20.000.000**, urut dari total terbesar.'],
    konsep: ['Variabel join harus sama persis: [[ex:ke ?p]] lalu [[?p ex:nama ?nama]].', 'Kolom non-agregat wajib ada di GROUP BY; ambang atas hasil agregat memakai HAVING.'],
    standar: ['Total per penerima', 'Ambang dengan HAVING', 'Urut menurun'],
    hints: ['Samakan variabel penerima di [[ex:ke]] dan pola [[ex:nama]].', 'SUM(?j) dengan GROUP BY ?nama, lalu HAVING (SUM(?j) > 20000000).'],
    setup: KOPERASI,
    starter: `${QX}

SELECT ?nama ?j
WHERE {
  ?t a ex:Transfer ; ex:dari ex:KasKoperasi ; ex:ke ?penerima ; ex:jumlah ?j .
  ?p ex:nama ?nama .
}
ORDER BY DESC(?j)
`,
    ref: `${QX}
SELECT ?nama (SUM(?j) AS ?total)
WHERE {
  ?t a ex:Transfer ; ex:dari ex:KasKoperasi ; ex:ke ?penerima ; ex:jumlah ?j .
  ?penerima ex:nama ?nama .
}
GROUP BY ?nama
HAVING (SUM(?j) > 20000000)
ORDER BY DESC(?total)`,
    sqlChecks: [{ name: 'Memakai HAVING', re: '\\bHAVING\\b' }],
  }),
  kisah({
    id: 'bm-4-cangkang', lang: 'sparql', track: 'graf', kesulitan: 3, minutes: 20,
    title: 'Perusahaan cangkang berlapis',
    cerita: {
      kisah: 'graf', bab: 4, gaya: 'teka-teki',
      pembuka: 'Data akta dari Kemenkumham masuk: CV Maju Bersama dimiliki PT Sentosa Abadi, yang dimiliki orang lain lagi. Pola klasik: kepemilikan berlapis untuk menyamarkan penerima manfaat sebenarnya (beneficial owner).\n\nKak Sinta: "Untuk setiap perusahaan yang menerima transfer kas, telusuri rantai [[ex:dimilikiOleh]] sampai ke **anggota koperasi**. Tampilkan perusahaan, nama anggota pemilik akhir, dan total uang yang diterima perusahaan itu."',
      penutup: 'Dua nama muncul: Arman, pemilik akhir CV Maju lewat PT Sentosa, dan Tiur, pemilik UD Tani. Toko Saprodi milik Pak Hasibuan tidak muncul karena ia bukan anggota koperasi. "Arman kenalan Dedi, dan Dedi kenalan bendahara," kata Kak Sinta pelan. "Sekarang kita butuh bukti uangnya kembali ke siapa."',
    },
    kasus: 'Beneficial ownership: property path berlapis + agregat per perusahaan.',
    brief: ['Perusahaan penerima: [[?t ex:dari ex:KasKoperasi ; ex:ke ?pr]] dengan [[?pr a ex:Perusahaan]].', 'Pemilik akhir: ikuti [[ex:dimilikiOleh]] satu lapis atau lebih sampai ke subjek bertipe [[ex:Anggota]].', 'Tampilkan **nama perusahaan**, **nama anggota**, dan **total** transfer, urut total terbesar.'],
    konsep: ['[[?pr ex:dimilikiOleh+ ?orang]] menembus lapisan kepemilikan berapa pun.', 'Batasi ujung rantai dengan tipe ([[?orang a ex:Anggota]]) agar perusahaan perantara tidak ikut.', 'Agregasi tetap per perusahaan: GROUP BY nama perusahaan dan nama anggota.'],
    standar: ['Kepemilikan berlapis', 'Hanya anggota koperasi', 'Total per perusahaan'],
    hints: ['?t a ex:Transfer ; ex:dari ex:KasKoperasi ; ex:ke ?pr ; ex:jumlah ?j . ?pr a ex:Perusahaan ; ex:nama ?perusahaan .', '?pr ex:dimilikiOleh+ ?o . ?o a ex:Anggota ; ex:nama ?pemilik .', 'GROUP BY ?perusahaan ?pemilik ORDER BY DESC(?total)'],
    setup: KOPERASI,
    starter: `${QX}

SELECT ?perusahaan ?pemilik (SUM(?j) AS ?total)
WHERE {
  ?t a ex:Transfer ; ex:dari ex:KasKoperasi ; ex:ke ?pr ; ex:jumlah ?j .
  ?pr a ex:Perusahaan ; ex:nama ?perusahaan ; ex:dimilikiOleh ?o .
  ?o ex:nama ?pemilik .
}
GROUP BY ?perusahaan ?pemilik
`,
    ref: `${QX}
SELECT ?perusahaan ?pemilik (SUM(?j) AS ?total)
WHERE {
  ?t a ex:Transfer ; ex:dari ex:KasKoperasi ; ex:ke ?pr ; ex:jumlah ?j .
  ?pr a ex:Perusahaan ; ex:nama ?perusahaan ; ex:dimilikiOleh+ ?o .
  ?o a ex:Anggota ; ex:nama ?pemilik .
}
GROUP BY ?perusahaan ?pemilik
ORDER BY DESC(?total)`,
    sqlChecks: [{ name: 'Memakai property path dimilikiOleh+', re: 'dimilikiOleh\\s*[+*]' }],
  }),
  kisah({
    id: 'bm-5-atm', lang: 'sparql', track: 'graf', kesulitan: 4, minutes: 30,
    title: 'Jejak tunai di sekitar rumah bendahara',
    cerita: {
      kisah: 'graf', bab: 5, gaya: 'teka-teki',
      pembuka: 'Bukti terakhir: rekaman penarikan ATM, lengkap dengan koordinat mesinnya. Hipotesis Kak Sinta: uang dari perusahaan cangkang ditarik tunai **dekat rumah Marlina**, lalu diserahkan langsung.\n\n"Cari penarikan tunai oleh **pemilik akhir perusahaan penerima kas** (temuanmu tadi), selama **Oktober 2026**, di ATM yang jaraknya **kurang dari 1,5 km** dari rumah Marlina. Tampilkan nama penarik, tanggal, dan jaraknya dalam meter."',
      penutup: 'Dua penarikan Rp10 juta oleh Arman di ATM Pasar, sekitar 750 meter dari rumah bendahara, masing-masing satu dan empat hari setelah transfer "pupuk" terakhir. Penarikan Tiur di Terminal terlalu jauh, dan penarikan Dedi tidak terkait perusahaan penerima.\n\nKak Sinta menutup laptop. "Relasi sosial, kepemilikan berlapis, aliran uang, dan lokasi: empat jenis data dalam satu graf, dijawab satu kueri. Kasus ini siap diserahkan ke penyidik." 🧵',
    },
    kasus: 'Gabungan property path, join multi-entitas, filter tanggal, dan GeoSPARQL dalam satu kueri.',
    brief: [
      'Pemilik akhir: perusahaan yang menerima transfer dari [[ex:KasKoperasi]] → [[ex:dimilikiOleh+]] → [[ex:Anggota]] (seperti misi sebelumnya).',
      'Penarikan: [[?pk a ex:Penarikan ; ex:oleh ?o ; ex:atm ?atm ; ex:tanggal ?tgl]]. ATM dan rumah Marlina punya geometri [[geo:hasGeometry/geo:asWKT]].',
      'Syarat: tanggal di **Oktober 2026** dan [[geof:distance]] ATM–rumah Marlina **< 1500 meter**.',
      'Tampilkan **nama penarik**, **tanggal**, dan **jarak** (meter, [[ROUND]]), tanpa duplikat, urut tanggal.',
    ],
    konsep: ['[[SELECT DISTINCT]] mencegah baris ganda bila seseorang memiliki beberapa perusahaan atau ada beberapa transfer.', 'Rentang tanggal: [[?tgl >= "2026-10-01"^^xsd:date && ?tgl <= "2026-10-31"^^xsd:date]].', 'Jarak dihitung dari titik ATM ke titik rumah: [[geof:distance(?titikAtm, ?rumah, uom:metre)]].'],
    standar: ['Satu kueri', 'Penarik = pemilik akhir perusahaan penerima kas', 'Filter tanggal & jarak', 'Tanpa duplikat'],
    hints: [
      '?t ex:dari ex:KasKoperasi ; ex:ke ?pr . ?pr a ex:Perusahaan ; ex:dimilikiOleh+ ?o . ?o a ex:Anggota ; ex:nama ?penarik .',
      '?pk a ex:Penarikan ; ex:oleh ?o ; ex:atm ?atm ; ex:tanggal ?tgl . ?atm geo:hasGeometry/geo:asWKT ?ta . ex:Marlina geo:hasGeometry/geo:asWKT ?rumah .',
      'BIND(ROUND(geof:distance(?ta, ?rumah, uom:metre)) AS ?jarak) FILTER(?jarak < 1500 && ?tgl >= "2026-10-01"^^xsd:date && ?tgl <= "2026-10-31"^^xsd:date)',
    ],
    setup: KOPERASI,
    starter: `${QG}

SELECT ?penarik ?tgl ?jarak
WHERE {
  ?pk a ex:Penarikan ; ex:oleh ?o ; ex:atm ?atm ; ex:tanggal ?tgl .
  ?o ex:nama ?penarik .
}
ORDER BY ?tgl
`,
    ref: `${QG}
SELECT DISTINCT ?penarik ?tgl ?jarak
WHERE {
  ?t a ex:Transfer ; ex:dari ex:KasKoperasi ; ex:ke ?pr .
  ?pr a ex:Perusahaan ; ex:dimilikiOleh+ ?o .
  ?o a ex:Anggota ; ex:nama ?penarik .
  ?pk a ex:Penarikan ; ex:oleh ?o ; ex:atm ?atm ; ex:tanggal ?tgl .
  ?atm geo:hasGeometry/geo:asWKT ?ta .
  ex:Marlina geo:hasGeometry/geo:asWKT ?rumah .
  BIND(ROUND(geof:distance(?ta, ?rumah, uom:metre)) AS ?jarak)
  FILTER(?jarak < 1500 && ?tgl >= "2026-10-01"^^xsd:date && ?tgl <= "2026-10-31"^^xsd:date)
}
ORDER BY ?tgl`,
    sqlChecks: [{ name: 'Memakai geof:distance', re: 'geof:distance' }, { name: 'Menelusuri kepemilikan dengan dimilikiOleh+', re: 'dimilikiOleh\\s*[+*]' }],
  }),
];

export default KISAH_GRAF;
