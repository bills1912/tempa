/** Parser Turtle (subset lengkap untuk belajar): @prefix/PREFIX, @base, a, ; , [], (), literal bertipe & berbahasa. */
import { tokenisasi, type Token } from './lexer.ts';
import { Graf, GalatRDF, RDF, RDF_TYPE, XSD, blank, iri, lit, type IRI, type Term, type Triple } from './model.ts';

export type HasilTurtle = { graf: Graf; prefiks: Record<string, string> };

export function parseTurtle(teks: string): HasilTurtle {
  const tk = tokenisasi(teks, false);
  let i = 0;
  const prefiks: Record<string, string> = {};
  let base = '';
  const graf = new Graf();
  let nomorBlank = 0;
  const lihat = () => tk[i];
  const maju = () => tk[i++];
  const galat = (pesan: string, t: Token = lihat()) => new GalatRDF(pesan, t.baris, t.kolom);
  const harap = (v: string, pesan: string) => { const t = lihat(); if (t.v !== v || (t.j !== 'punc' && t.j !== 'op')) throw galat(pesan); return maju(); };

  const selesaikanIRI = (v: string) => (/^[a-z][a-z0-9+.-]*:/i.test(v) || !base ? v : base + v);
  const pname = (t: Token): IRI => {
    const k = t.v.indexOf(':');
    const p = t.v.slice(0, k);
    if (!(p in prefiks)) throw galat(`Prefiks "${p}:" belum dideklarasikan. Tambahkan baris seperti:  @prefix ${p || ''}: <http://contoh.org/> .`, t);
    return iri(prefiks[p] + decodeURIComponent(t.v.slice(k + 1)));
  };

  const term = (posisi: 'subjek' | 'objek'): Term => {
    const t = lihat();
    if (t.j === 'iri') { maju(); return iri(selesaikanIRI(t.v)); }
    if (t.j === 'pname') { maju(); return pname(t); }
    if (t.j === 'blank') { maju(); return blank(t.v); }
    if (t.j === 'punc' && t.v === '[') {
      maju();
      const b = blank(`b${++nomorBlank}`);
      if (lihat().v === ']') { maju(); return b; }
      daftarPredikat(b);
      harap(']', 'Blank node "[" harus ditutup dengan "]"');
      return b;
    }
    if (t.j === 'punc' && t.v === '(') {
      maju();
      const isi: Term[] = [];
      while (lihat().v !== ')') { if (lihat().j === 'eof') throw galat('Koleksi "(" belum ditutup dengan ")"'); isi.push(term('objek')); }
      maju();
      if (!isi.length) return iri(RDF + 'nil');
      const simpul = isi.map(() => blank(`l${++nomorBlank}`));
      isi.forEach((x, k) => {
        graf.tambah({ s: simpul[k], p: iri(RDF + 'first'), o: x, baris: t.baris });
        graf.tambah({ s: simpul[k], p: iri(RDF + 'rest'), o: k + 1 < isi.length ? simpul[k + 1] : iri(RDF + 'nil'), baris: t.baris });
      });
      return simpul[0];
    }
    if (posisi === 'subjek') {
      if (t.j === 'string' || t.j === 'number') throw galat('Literal (teks/angka) tidak boleh menjadi SUBJEK. Subjek harus IRI atau blank node.', t);
      if (t.j === 'eof') throw galat('Data berakhir padahal kalimat belum lengkap', t);
      throw galat(`"${t.v}" tidak bisa menjadi subjek. Pakai IRI seperti ex:Budi atau <http://...>.`, t);
    }
    if (t.j === 'string') {
      maju();
      if (lihat().j === 'langtag') return lit(t.v, undefined, maju().v);
      if (lihat().v === '^^') {
        maju();
        const d = lihat();
        if (d.j === 'iri') { maju(); return lit(t.v, selesaikanIRI(d.v)); }
        if (d.j === 'pname') { maju(); return lit(t.v, pname(d).v); }
        throw galat('Setelah "^^" harus ada tipe data, misalnya xsd:integer', d);
      }
      return lit(t.v);
    }
    if (t.j === 'number') { maju(); return lit(t.v, XSD + t.dt); }
    if (t.j === 'kata' && (t.v === 'true' || t.v === 'false')) { maju(); return lit(t.v, XSD + 'boolean'); }
    if (t.j === 'eof') throw galat('Data berakhir padahal objek belum ditulis', t);
    throw galat(`"${t.v}" tidak bisa menjadi objek. Objek boleh IRI, literal ("teks", 42), atau blank node.`, t);
  };

  const predikat = (): IRI => {
    const t = lihat();
    if (t.j === 'kata' && t.v === 'a') { maju(); return iri(RDF_TYPE); }
    if (t.j === 'iri') { maju(); return iri(selesaikanIRI(t.v)); }
    if (t.j === 'pname') { maju(); return pname(t); }
    if (t.j === 'string' || t.j === 'number') throw galat('Literal tidak boleh menjadi PREDIKAT. Predikat harus IRI, mis. ex:kenal.', t);
    if (t.j === 'blank' || t.v === '[') throw galat('Blank node tidak boleh menjadi predikat.', t);
    throw galat(`Di sini seharusnya predikat (kata kerja/hubungan), tapi tertulis "${t.v || 'akhir data'}".`, t);
  };

  const daftarPredikat = (s: Term) => {
    for (;;) {
      const tp = lihat();
      const p = predikat();
      for (;;) {
        const o = term('objek');
        graf.tambah({ s, p, o, baris: tp.baris } as Triple);
        if (lihat().v === ',' && lihat().j === 'punc') { maju(); continue; }
        break;
      }
      if (lihat().v === ';' && lihat().j === 'punc') {
        while (lihat().v === ';') maju();
        if (lihat().v === '.' || lihat().v === ']') return;
        continue;
      }
      return;
    }
  };

  while (lihat().j !== 'eof') {
    const t = lihat();
    if (t.j === 'kata' && (t.v === '@prefix' || t.v.toUpperCase() === 'PREFIX')) {
      maju();
      const p = lihat();
      if (p.j !== 'pname' || !p.v.endsWith(':')) throw galat('Setelah @prefix tulis nama prefiks yang diakhiri titik dua, mis.  @prefix ex: <http://contoh.org/> .', p);
      maju();
      const u = lihat();
      if (u.j !== 'iri') throw galat('Prefiks harus menunjuk ke IRI dalam kurung sudut, mis. <http://contoh.org/>', u);
      maju();
      prefiks[p.v.slice(0, -1)] = selesaikanIRI(u.v);
      if (t.v === '@prefix') harap('.', 'Deklarasi @prefix harus diakhiri titik "."');
      continue;
    }
    if (t.j === 'kata' && (t.v === '@base' || t.v.toUpperCase() === 'BASE')) {
      maju();
      const u = lihat();
      if (u.j !== 'iri') throw galat('@base harus diikuti IRI', u);
      maju(); base = u.v;
      if (t.v === '@base') harap('.', '@base harus diakhiri titik "."');
      continue;
    }
    const awal = lihat();
    const s = term('subjek');
    if (awal.v === '[' && lihat().v === '.') { maju(); continue; }
    daftarPredikat(s);
    const akhir = lihat();
    if (akhir.v !== '.') {
      if (akhir.j === 'eof') throw galat('Kalimat terakhir belum diakhiri titik "." — setiap pernyataan Turtle ditutup dengan titik.', akhir);
      throw galat(`Diharapkan titik "." (akhir kalimat), ";" (predikat lain), atau "," (objek lain), tapi tertulis "${akhir.v}".`, akhir);
    }
    maju();
  }
  graf.prefiks = prefiks;
  return { graf, prefiks };
}
