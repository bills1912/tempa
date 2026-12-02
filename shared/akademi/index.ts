/** Daftar kursus Akademi. Tambah kursus baru di sini (id pelajaran harus unik global). */
import type { Kursus, Pelajaran } from './tipe.ts';
import RDF1 from './rdf-1.ts';
import RDF2 from './rdf-2.ts';
import RDF3 from './rdf-3.ts';
import RDF4 from './rdf-4.ts';
import RDF5 from './rdf-5.ts';
import RDF6 from './rdf-6.ts';
import RDF7 from './rdf-7.ts';
import { UJI_BAB } from './uji.ts';

export type { Kursus, Pelajaran, Langkah, Bab, Pemeran, Ucapan } from './tipe.ts';

const [L01, L02, L03, L04] = RDF1;
const [L05, L06, L07, L08] = RDF2;
const [L09, L10, L11, L12, L13] = RDF3;
const [L14, L15, L16, L17] = RDF4;
const [L18, L19, L20, L21] = RDF5;
const [L22, L23, L24] = RDF6;
const [L25, L26, L27, L28] = RDF7;

export const KURSUS: Kursus[] = [
  {
    id: 'graph-rdf',
    judul: 'Graph Database: RDF dari Nol',
    sub: 'Triple, Turtle, SPARQL, dan knowledge graph',
    deskripsi: 'Belajar graph database dari nol lewat kisah Pustaka Lontar: dari menggambar hubungan di papan tulis, menulis data Turtle, bertanya dengan SPARQL, kueri spasial GeoSPARQL dan citra satelit, sampai membangun knowledge graph kopi desa dan peringatan banjir.',
    warna: 'from-aksen-500 to-violet-600',
    pemeran: {},
    bab: [
      { judul: 'Dunia yang terhubung', sub: 'Kenapa graf, dan apa itu graf', pelajaran: [L01] },
      { judul: 'Kalimat tiga bagian', sub: 'Triple, IRI, prefiks, literal', pelajaran: [L02, L03, L04] },
      { judul: 'Menulis graf dengan Turtle', sub: 'Sintaks, singkatan, kelas, blank node', pelajaran: [L05, L06, L07, L08] },
      { judul: 'Bertanya dengan SPARQL', sub: 'SELECT, join, FILTER, OPTIONAL, urutan', pelajaran: [L09, L10, L11, L12, L13] },
      { judul: 'SPARQL tingkat lanjut', sub: 'Agregat, UNION, property path, pembaruan', pelajaran: [L14, L15, L16, L17] },
      { judul: 'Skema & ontologi', sub: 'RDFS, inferensi, kosakata bersama', pelajaran: [L18, L19] },
      { judul: 'Graf spasial dengan GeoSPARQL', sub: 'Geometri WKT, jarak, wilayah, statistik spasial', pelajaran: [L22, L23, L24] },
      { judul: 'Citra satelit & big data', sub: 'Katalog citra, observasi NDVI, skala besar, peringatan banjir', pelajaran: [L25, L26, L27, L28] },
      { judul: 'Proyek & langkah berikutnya', sub: 'Knowledge graph nyata, RDF vs property graph', pelajaran: [L20, L21] },
    ],
  },
];

// Setiap bab ditutup satu Uji Bab (≥10 soal) untuk mematangkan konsep.
KURSUS[0].bab.forEach((b, i) => { if (UJI_BAB[i]) b.pelajaran.push(UJI_BAB[i]); });

export type InfoPelajaran = { kursus: Kursus; bab: number; urut: number; pelajaran: Pelajaran; sebelum?: Pelajaran; sesudah?: Pelajaran };

export const PELAJARAN = new Map<string, InfoPelajaran>();
for (const k of KURSUS) {
  const semua = k.bab.flatMap((b, bi) => b.pelajaran.map((p) => ({ p, bi })));
  semua.forEach(({ p, bi }, i) => PELAJARAN.set(p.id, { kursus: k, bab: bi, urut: i + 1, pelajaran: p, sebelum: semua[i - 1]?.p, sesudah: semua[i + 1]?.p }));
}
export const pelajaranKursus = (k: Kursus) => k.bab.flatMap((b) => b.pelajaran);
export const KURSUS_PER_ID = new Map(KURSUS.map((k) => [k.id, k]));
