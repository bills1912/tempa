/**
 * MODEL RDF — term, triple, graf, dan alat bantu tampilan.
 * Dipakai mesin Turtle/SPARQL Akademi (shared/rdf/*) dan komponen visual (src/akademi/*).
 * Murni data & fungsi: tidak pernah mengeksekusi kode pengguna.
 */

export type IRI = { t: 'iri'; v: string };
export type Blank = { t: 'blank'; v: string };
export type Literal = { t: 'lit'; v: string; dt: string; lang?: string };
export type Term = IRI | Blank | Literal;
export type Triple = { s: Term; p: IRI; o: Term; baris?: number; inferensi?: boolean };

export const XSD = 'http://www.w3.org/2001/XMLSchema#';
export const RDF = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#';
export const RDFS = 'http://www.w3.org/2000/01/rdf-schema#';
export const RDF_TYPE = RDF + 'type';
export const XSD_STRING = XSD + 'string';
export const RDF_LANGSTRING = RDF + 'langString';

/** Prefiks umum yang dikenali walau tidak dideklarasikan (hanya untuk TAMPILAN, bukan parsing). */
export const PREFIKS_UMUM: Record<string, string> = {
  rdf: RDF, rdfs: RDFS, xsd: XSD,
  owl: 'http://www.w3.org/2002/07/owl#',
  foaf: 'http://xmlns.com/foaf/0.1/',
  schema: 'https://schema.org/',
  skos: 'http://www.w3.org/2004/02/skos/core#',
  dc: 'http://purl.org/dc/terms/',
};

export const iri = (v: string): IRI => ({ t: 'iri', v });
export const blank = (v: string): Blank => ({ t: 'blank', v });
export const lit = (v: string, dt = XSD_STRING, lang?: string): Literal =>
  lang ? { t: 'lit', v, dt: RDF_LANGSTRING, lang: lang.toLowerCase() } : { t: 'lit', v, dt };

export const kunciTerm = (x: Term): string =>
  x.t === 'iri' ? `<${x.v}>` : x.t === 'blank' ? `_:${x.v}` : `"${x.v}"${x.lang ? '@' + x.lang : '^^' + x.dt}`;
export const kunciTriple = (tr: Triple) => `${kunciTerm(tr.s)} ${kunciTerm(tr.p)} ${kunciTerm(tr.o)}`;
export const samaTerm = (a: Term | undefined, b: Term | undefined) => !!a && !!b && kunciTerm(a) === kunciTerm(b);

const ANGKA = new Set(['integer', 'decimal', 'double', 'float', 'int', 'long', 'short', 'nonNegativeInteger', 'positiveInteger', 'negativeInteger', 'nonPositiveInteger', 'byte', 'unsignedInt'].map((x) => XSD + x));
export const literalAngka = (x: Term): boolean => x.t === 'lit' && ANGKA.has(x.dt);
export const nilaiAngka = (x: Term): number | null => {
  if (!literalAngka(x)) return null;
  const n = Number(x.v);
  return Number.isFinite(n) ? n : null;
};

/** Ringkas IRI memakai prefiks yang dideklarasikan (lalu prefiks umum). */
export function ringkasIRI(v: string, prefiks: Record<string, string> = {}): string {
  let terbaik: [string, string] | null = null;
  for (const daftar of [prefiks, PREFIKS_UMUM]) {
    for (const [p, ns] of Object.entries(daftar)) {
      if (ns && v.startsWith(ns) && (!terbaik || ns.length > terbaik[1].length)) {
        const lokal = v.slice(ns.length);
        if (/^[A-Za-z0-9_\-À-ɏ]*$/.test(lokal)) terbaik = [p, ns];
      }
    }
    if (terbaik) break;
  }
  return terbaik ? `${terbaik[0]}:${v.slice(terbaik[1].length)}` : `<${v}>`;
}

/** Teks ringkas sebuah term untuk ditampilkan (gaya Turtle). */
export function tampilTerm(x: Term | undefined, prefiks: Record<string, string> = {}): string {
  if (!x) return '';
  if (x.t === 'iri') return x.v === RDF_TYPE ? 'rdf:type' : ringkasIRI(x.v, prefiks);
  if (x.t === 'blank') return `_:${x.v}`;
  if (x.lang) return `"${x.v}"@${x.lang}`;
  if (x.dt === XSD_STRING) return `"${x.v}"`;
  if (literalAngka(x) && (x.dt === XSD + 'integer' || x.dt === XSD + 'decimal')) return x.v;
  if (x.dt === XSD + 'boolean') return x.v;
  return `"${x.v}"^^${ringkasIRI(x.dt, prefiks)}`;
}

/** Label pendek untuk simpul graf (tanpa prefiks bila ada nama lokal). */
export function labelSimpul(x: Term, prefiks: Record<string, string> = {}): string {
  if (x.t === 'lit') return x.lang ? `"${x.v}"@${x.lang}` : literalAngka(x) || x.dt === XSD + 'boolean' ? x.v : `"${x.v}"`;
  if (x.t === 'blank') return `_:${x.v}`;
  return ringkasIRI(x.v, prefiks);
}

/** Himpunan triple tanpa duplikat. */
export class Graf {
  triples: Triple[] = [];
  private kunci = new Set<string>();
  prefiks: Record<string, string> = {};
  constructor(awal: Triple[] = [], prefiks: Record<string, string> = {}) {
    for (const t of awal) this.tambah(t);
    this.prefiks = { ...prefiks };
  }
  get ukuran() { return this.triples.length; }
  punya(t: Triple) { return this.kunci.has(kunciTriple(t)); }
  tambah(t: Triple) {
    const k = kunciTriple(t);
    if (this.kunci.has(k)) return false;
    this.kunci.add(k); this.triples.push(t); return true;
  }
  hapus(t: Triple) {
    const k = kunciTriple(t);
    if (!this.kunci.has(k)) return false;
    this.kunci.delete(k); this.triples = this.triples.filter((x) => kunciTriple(x) !== k); return true;
  }
  salin() { const g = new Graf(this.triples.map((t) => ({ ...t })), this.prefiks); return g; }
  /** Cocokkan pola (undefined = bebas). */
  cocok(s?: Term, p?: Term, o?: Term): Triple[] {
    return this.triples.filter((t) => (!s || samaTerm(t.s, s)) && (!p || samaTerm(t.p, p)) && (!o || samaTerm(t.o, o)));
  }
  simpul(): Term[] {
    const m = new Map<string, Term>();
    for (const t of this.triples) { m.set(kunciTerm(t.s), t.s); m.set(kunciTerm(t.o), t.o); }
    return [...m.values()];
  }
}

/** Galat yang ramah pemula, dengan nomor baris & kolom. */
export class GalatRDF extends Error {
  baris: number;
  kolom: number;
  constructor(pesan: string, baris: number, kolom: number) {
    super(pesan);
    this.baris = baris;
    this.kolom = kolom;
  }
}
