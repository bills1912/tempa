/**
 * MESIN SPARQL (subset untuk belajar) dengan JEJAK eksekusi untuk visualisasi langkah demi langkah.
 *
 * Didukung: PREFIX, SELECT [DISTINCT] (var | * | (ekspresi AS ?v)), ASK, CONSTRUCT,
 * WHERE { pola triple (; , a), FILTER, OPTIONAL, UNION, BIND, MINUS, VALUES, {sub-grup} },
 * property path ( / | ^ * + ? ), GROUP BY, HAVING, agregat (COUNT SUM AVG MIN MAX SAMPLE GROUP_CONCAT),
 * ORDER BY, LIMIT, OFFSET, serta pembaruan INSERT DATA / DELETE DATA / DELETE-INSERT … WHERE.
 */
import { tokenisasi, type Token } from './lexer.ts';
import { GEOF, jarak, luas, satuan, sfIntersects, sfWithin, uraiWKT, type Geometri } from './geo.ts';
import {
  Graf, GalatRDF, RDF_LANGSTRING, RDF_TYPE, XSD, XSD_STRING, blank, iri, kunciTerm, lit, literalAngka, nilaiAngka, samaTerm, tampilTerm,
  type IRI, type Literal, type Term, type Triple,
} from './model.ts';

/* ============================== AST ============================== */
type Var = { t: 'var'; v: string };
type Simpul = Term | Var;
type Path =
  | { k: 'iri'; iri: IRI }
  | { k: 'inv'; p: Path }
  | { k: 'seq'; a: Path[] }
  | { k: 'alt'; a: Path[] }
  | { k: 'mod'; p: Path; m: '*' | '+' | '?' };
export type Pola = { s: Simpul; p: Simpul | Path; o: Simpul; baris: number; teks: string };
type Ekspr =
  | { k: 'term'; x: Term }
  | { k: 'var'; v: string }
  | { k: 'op'; op: string; a: Ekspr; b: Ekspr }
  | { k: 'not'; a: Ekspr }
  | { k: 'neg'; a: Ekspr }
  | { k: 'fn'; f: string; args: Ekspr[] }
  | { k: 'in'; a: Ekspr; daftar: Ekspr[]; negasi: boolean }
  | { k: 'exists'; g: Grup; negasi: boolean }
  | { k: 'agg'; f: string; arg: Ekspr | null; distinct: boolean; sep: string; idx: number };
type Elemen =
  | { k: 'bgp'; pola: Pola[] }
  | { k: 'filter'; e: Ekspr; baris: number; teks: string }
  | { k: 'optional'; g: Grup; baris: number }
  | { k: 'union'; gs: Grup[]; baris: number }
  | { k: 'minus'; g: Grup; baris: number }
  | { k: 'bind'; e: Ekspr; v: string; baris: number; teks: string }
  | { k: 'values'; vars: string[]; baris: (Term | undefined)[][] }
  | { k: 'grup'; g: Grup };
type Grup = { el: Elemen[] };
type Proyeksi = { v: string; e?: Ekspr };
type Urut = { e: Ekspr; turun: boolean };
type Kueri = {
  jenis: 'select' | 'ask' | 'construct';
  distinct: boolean;
  semua: boolean;
  proyeksi: Proyeksi[];
  templat: Pola[];
  where: Grup;
  groupBy: Ekspr[];
  having: Ekspr[];
  orderBy: Urut[];
  limit?: number;
  offset?: number;
  agg: Extract<Ekspr, { k: 'agg' }>[];
};
type Pembaruan =
  | { k: 'insertData'; triples: Pola[] }
  | { k: 'deleteData'; triples: Pola[] }
  | { k: 'modify'; hapus: Pola[]; tambah: Pola[]; where: Grup };

export type Baris = Record<string, Term>;
export type LangkahJejak = {
  jenis: 'pola' | 'filter' | 'optional' | 'union' | 'bind' | 'minus' | 'values' | 'agregat' | 'urut' | 'batas' | 'distinct' | 'proyeksi';
  baris: number;
  teks: string;
  keterangan: string;
  sebelum: number;
  sesudah: number;
  /** contoh baris hasil setelah langkah ini (maks 12) */
  contoh: Baris[];
  /** triple yang tersentuh (untuk disorot di graf) */
  triples: Triple[];
};
export type HasilSparql =
  | { jenis: 'select'; vars: string[]; baris: Baris[]; jejak: LangkahJejak[]; prefiks: Record<string, string>; terpotong: boolean }
  | { jenis: 'ask'; nilai: boolean; jejak: LangkahJejak[]; prefiks: Record<string, string> }
  | { jenis: 'construct'; triples: Triple[]; jejak: LangkahJejak[]; prefiks: Record<string, string> }
  | { jenis: 'update'; ditambah: Triple[]; dihapus: Triple[]; graf: Graf; prefiks: Record<string, string> };

const MAKS_BARIS = 5000;

/* ============================== PARSER ============================== */
class Parser {
  tk: Token[];
  i = 0;
  teks: string[];
  prefiks: Record<string, string>;
  agg: Extract<Ekspr, { k: 'agg' }>[] = [];
  nomorBlank = 0;
  constructor(teks: string, prefiks: Record<string, string>) {
    this.tk = tokenisasi(teks, true);
    this.teks = teks.split('\n');
    this.prefiks = { ...prefiks };
  }
  lihat(n = 0) { return this.tk[this.i + n]; }
  maju() { return this.tk[this.i++]; }
  galat(pesan: string, t: Token = this.lihat()) { return new GalatRDF(pesan, t.baris, t.kolom); }
  kata(v: string, n = 0) { const t = this.lihat(n); return t.j === 'kata' && t.v.toUpperCase() === v; }
  punc(v: string) { const t = this.lihat(); return (t.j === 'punc' || t.j === 'op') && t.v === v; }
  harap(v: string, pesan: string) { if (!this.punc(v)) throw this.galat(pesan); return this.maju(); }
  harapKata(v: string, pesan: string) { if (!this.kata(v)) throw this.galat(pesan); return this.maju(); }
  baris(t: Token) { return (this.teks[t.baris - 1] ?? '').trim(); }
  /** Potongan sumber mulai token t sampai kurung penutup yang berpasangan (untuk FILTER/BIND di kueri satu baris). */
  potong(t: Token) {
    const b = this.teks[t.baris - 1] ?? '';
    let k = t.kolom - 1, dalam = 0, mulai = false;
    for (; k < b.length; k++) { if (b[k] === '(') { dalam++; mulai = true; } else if (b[k] === ')') { dalam--; if (mulai && dalam === 0) { k++; break; } } }
    return b.slice(t.kolom - 1, k).trim() || this.baris(t);
  }
  fmt(x: Simpul | Path): string {
    if ('k' in x) {
      switch (x.k) {
        case 'iri': return tampilTerm(x.iri, this.prefiks);
        case 'inv': return '^' + this.fmt(x.p);
        case 'mod': return this.fmt(x.p) + x.m;
        case 'seq': return x.a.map((y) => this.fmt(y)).join('/');
        case 'alt': return '(' + x.a.map((y) => this.fmt(y)).join('|') + ')';
      }
    }
    if (x.t === 'var') return x.v.startsWith('_b') ? '[]' : '?' + x.v;
    if (x.t === 'iri' && x.v === RDF_TYPE) return 'a';
    return tampilTerm(x, this.prefiks);
  }

  prolog() {
    for (;;) {
      if (this.kata('PREFIX')) {
        this.maju();
        const p = this.lihat();
        if (p.j !== 'pname' || !p.v.endsWith(':')) throw this.galat('Setelah PREFIX tulis nama prefiks diakhiri ":", mis.  PREFIX ex: <http://contoh.org/>', p);
        this.maju();
        const u = this.lihat();
        if (u.j !== 'iri') throw this.galat('PREFIX harus menunjuk IRI dalam kurung sudut <...>', u);
        this.maju();
        this.prefiks[p.v.slice(0, -1)] = u.v;
        if (this.punc('.')) throw this.galat('Di SPARQL, baris PREFIX TIDAK diakhiri titik (beda dengan @prefix di Turtle).');
      } else if (this.kata('BASE')) { this.maju(); this.maju(); } else break;
    }
  }

  pname(t: Token): IRI {
    const k = t.v.indexOf(':');
    const p = t.v.slice(0, k);
    if (!(p in this.prefiks)) throw this.galat(`Prefiks "${p}:" belum dideklarasikan. Tambahkan:  PREFIX ${p}: <...>  di atas kueri.`, t);
    return iri(this.prefiks[p] + t.v.slice(k + 1));
  }

  /* ---------- term & simpul ---------- */
  simpul(bolehLiteral: boolean, kumpulan?: Pola[]): Simpul {
    const t = this.lihat();
    if (t.j === 'var') { this.maju(); return { t: 'var', v: t.v }; }
    if (t.j === 'iri') { this.maju(); return iri(t.v); }
    if (t.j === 'pname') { this.maju(); return this.pname(t); }
    if (t.j === 'blank') { this.maju(); return { t: 'var', v: '_b_' + t.v }; }
    if (t.j === 'punc' && t.v === '[' && kumpulan) {
      this.maju();
      const v: Var = { t: 'var', v: `_b${++this.nomorBlank}` };
      if (!this.punc(']')) this.daftarPredikat(v, kumpulan);
      this.harap(']', 'Kurung "[" belum ditutup dengan "]"');
      return v;
    }
    if (bolehLiteral) { const x = this.literal(); if (x) return x; }
    if (t.j === 'eof') throw this.galat('Kueri berakhir padahal pola belum lengkap. Ada kurung kurawal "}" yang kurang?');
    throw this.galat(`"${t.v}" tidak bisa dipakai di posisi ini. Pakai variabel (?x), IRI (ex:Budi), atau literal.`, t);
  }

  literal(): Literal | null {
    const t = this.lihat();
    if (t.j === 'string') {
      this.maju();
      if (this.lihat().j === 'langtag') return lit(t.v, undefined, this.maju().v);
      if (this.punc('^^')) {
        this.maju();
        const d = this.lihat();
        if (d.j === 'iri') { this.maju(); return lit(t.v, d.v); }
        if (d.j === 'pname') { this.maju(); return lit(t.v, this.pname(d).v); }
        throw this.galat('Setelah "^^" harus ada tipe data, mis. xsd:integer', d);
      }
      return lit(t.v);
    }
    if (t.j === 'number') { this.maju(); return lit(t.v, XSD + t.dt); }
    if (t.j === 'kata' && (t.v === 'true' || t.v === 'false')) { this.maju(); return lit(t.v, XSD + 'boolean'); }
    return null;
  }

  /* ---------- property path ---------- */
  path(): Simpul | Path {
    const t = this.lihat();
    if (t.j === 'var') { this.maju(); return { t: 'var', v: t.v }; }
    const p = this.pathAlt();
    return p.k === 'iri' ? p.iri : p;
  }
  pathAlt(): Path {
    const a = [this.pathSeq()];
    while (this.punc('|')) { this.maju(); a.push(this.pathSeq()); }
    return a.length === 1 ? a[0] : { k: 'alt', a };
  }
  pathSeq(): Path {
    const a = [this.pathElt()];
    while (this.punc('/')) { this.maju(); a.push(this.pathElt()); }
    return a.length === 1 ? a[0] : { k: 'seq', a };
  }
  pathElt(): Path {
    let inv = false;
    if (this.punc('^')) { this.maju(); inv = true; }
    let p: Path;
    const t = this.lihat();
    if (t.j === 'kata' && t.v === 'a') { this.maju(); p = { k: 'iri', iri: iri(RDF_TYPE) }; }
    else if (t.j === 'iri') { this.maju(); p = { k: 'iri', iri: iri(t.v) }; }
    else if (t.j === 'pname') { this.maju(); p = { k: 'iri', iri: this.pname(t) }; }
    else if (this.punc('(')) { this.maju(); p = this.pathAlt(); this.harap(')', 'Kurung path belum ditutup ")"'); }
    else if (t.j === 'string' || t.j === 'number') throw this.galat('Literal tidak boleh menjadi predikat. Predikat harus IRI atau variabel.', t);
    else throw this.galat(`Di sini seharusnya predikat (mis. ex:kenal atau ?p), tapi tertulis "${t.v || 'akhir kueri'}".`, t);
    const m = this.lihat();
    if ((m.j === 'op' && (m.v === '*' || m.v === '+' || m.v === '?'))) { this.maju(); p = { k: 'mod', p, m: m.v as '*' | '+' | '?' }; }
    return inv ? { k: 'inv', p } : p;
  }

  daftarPredikat(s: Simpul, kumpulan: Pola[]) {
    for (;;) {
      const tp = this.lihat();
      const p = this.path();
      for (;;) {
        const o = this.simpul(true, kumpulan);
        kumpulan.push({ s, p, o, baris: tp.baris, teks: `${this.fmt(s)} ${this.fmt(p)} ${this.fmt(o)}` });
        if (this.punc(',')) { this.maju(); continue; }
        break;
      }
      if (this.punc(';')) {
        while (this.punc(';')) this.maju();
        if (this.punc('.') || this.punc('}') || this.punc(']')) return;
        continue;
      }
      return;
    }
  }

  blokTriple(kumpulan: Pola[]) {
    for (;;) {
      const s = this.simpul(false, kumpulan);
      if (!(this.punc('.') || this.punc('}')) || !(s.t === 'var' && s.v.startsWith('_b'))) this.daftarPredikat(s, kumpulan);
      if (this.punc('.')) {
        this.maju();
        const t = this.lihat();
        if (t.j === 'var' || t.j === 'iri' || t.j === 'pname' || t.j === 'blank' || this.punc('[')) continue;
      }
      return;
    }
  }

  /* ---------- grup ---------- */
  grup(): Grup {
    this.harap('{', 'Diharapkan kurung kurawal "{" untuk membuka pola');
    const el: Elemen[] = [];
    let bgp: Pola[] = [];
    const tutupBgp = () => { if (bgp.length) { el.push({ k: 'bgp', pola: bgp }); bgp = []; } };
    for (;;) {
      const t = this.lihat();
      if (this.punc('}')) { this.maju(); break; }
      if (t.j === 'eof') throw this.galat('Kurung kurawal "{" belum ditutup dengan "}"');
      if (this.kata('FILTER')) {
        tutupBgp(); this.maju();
        const e = this.punc('(') ? this.ekspresiKurung() : this.panggilan();
        el.push({ k: 'filter', e, baris: t.baris, teks: this.potong(t) });
      } else if (this.kata('OPTIONAL')) {
        tutupBgp(); this.maju();
        el.push({ k: 'optional', g: this.grup(), baris: t.baris });
      } else if (this.kata('MINUS')) {
        tutupBgp(); this.maju();
        el.push({ k: 'minus', g: this.grup(), baris: t.baris });
      } else if (this.kata('BIND')) {
        tutupBgp(); this.maju();
        this.harap('(', 'BIND ditulis: BIND(ekspresi AS ?nama)');
        const e = this.ekspresi();
        this.harapKata('AS', 'Di dalam BIND butuh kata AS: BIND(ekspresi AS ?nama)');
        const v = this.lihat();
        if (v.j !== 'var') throw this.galat('Setelah AS tulis nama variabel baru, mis. ?total', v);
        this.maju();
        this.harap(')', 'BIND belum ditutup ")"');
        el.push({ k: 'bind', e, v: v.v, baris: t.baris, teks: this.potong(t) });
      } else if (this.kata('VALUES')) {
        tutupBgp(); this.maju();
        el.push(this.values());
      } else if (this.punc('{')) {
        tutupBgp();
        const gs = [this.grup()];
        while (this.kata('UNION')) { this.maju(); gs.push(this.grup()); }
        el.push(gs.length > 1 ? { k: 'union', gs, baris: t.baris } : { k: 'grup', g: gs[0] });
      } else {
        this.blokTriple(bgp);
      }
      if (this.punc('.')) this.maju();
    }
    tutupBgp();
    return { el };
  }

  values(): Elemen {
    const vars: string[] = [];
    let tunggal = false;
    if (this.lihat().j === 'var') { vars.push(this.maju().v); tunggal = true; }
    else {
      this.harap('(', 'VALUES ditulis: VALUES ?x { ... }  atau  VALUES (?x ?y) { (...) }');
      while (this.lihat().j === 'var') vars.push(this.maju().v);
      this.harap(')', 'Daftar variabel VALUES belum ditutup ")"');
    }
    this.harap('{', 'VALUES butuh "{"');
    const baris: (Term | undefined)[][] = [];
    const nilai = (): Term | undefined => {
      if (this.kata('UNDEF')) { this.maju(); return undefined; }
      const s = this.simpul(true);
      if (s.t === 'var') throw this.galat('Isi VALUES harus nilai tetap, bukan variabel');
      return s;
    };
    while (!this.punc('}')) {
      if (tunggal) baris.push([nilai()]);
      else {
        this.harap('(', 'Setiap baris VALUES ditulis dalam kurung ( ... )');
        const r: (Term | undefined)[] = [];
        while (!this.punc(')')) r.push(nilai());
        this.maju();
        if (r.length !== vars.length) throw this.galat(`Baris VALUES berisi ${r.length} nilai, padahal ada ${vars.length} variabel`);
        baris.push(r);
      }
    }
    this.maju();
    return { k: 'values', vars, baris };
  }

  /* ---------- ekspresi ---------- */
  ekspresiKurung(): Ekspr { this.harap('(', 'Diharapkan "("'); const e = this.ekspresi(); this.harap(')', 'Kurung ")" kurang — cek pasangan kurung pada FILTER/ekspresi'); return e; }
  ekspresi(): Ekspr { return this.atau(); }
  atau(): Ekspr { let a = this.dan(); while (this.punc('||')) { this.maju(); a = { k: 'op', op: '||', a, b: this.dan() }; } return a; }
  dan(): Ekspr { let a = this.relasi(); while (this.punc('&&')) { this.maju(); a = { k: 'op', op: '&&', a, b: this.relasi() }; } return a; }
  relasi(): Ekspr {
    const a = this.tambah();
    const t = this.lihat();
    if (t.j === 'op' && ['=', '!=', '<', '>', '<=', '>='].includes(t.v)) { this.maju(); return { k: 'op', op: t.v, a, b: this.tambah() }; }
    if (this.kata('IN') || (this.kata('NOT') && this.kata('IN', 1))) {
      const negasi = this.kata('NOT'); if (negasi) this.maju(); this.maju();
      this.harap('(', 'IN ditulis: ?x IN (nilai1, nilai2)');
      const daftar: Ekspr[] = [];
      while (!this.punc(')')) { daftar.push(this.ekspresi()); if (this.punc(',')) this.maju(); }
      this.maju();
      return { k: 'in', a, daftar, negasi };
    }
    return a;
  }
  tambah(): Ekspr {
    let a = this.kali();
    for (;;) {
      const t = this.lihat();
      if (t.j === 'op' && (t.v === '+' || t.v === '-')) { this.maju(); a = { k: 'op', op: t.v, a, b: this.kali() }; }
      else if (t.j === 'number' && /^[+-]/.test(t.v)) { this.maju(); a = { k: 'op', op: t.v[0], a, b: { k: 'term', x: lit(t.v.slice(1), XSD + t.dt) } }; }
      else return a;
    }
  }
  kali(): Ekspr {
    let a = this.unari();
    for (;;) {
      const t = this.lihat();
      if (t.j === 'op' && (t.v === '*' || t.v === '/')) { this.maju(); a = { k: 'op', op: t.v, a, b: this.unari() }; } else return a;
    }
  }
  unari(): Ekspr {
    if (this.punc('!')) { this.maju(); return { k: 'not', a: this.unari() }; }
    if (this.punc('-')) { this.maju(); return { k: 'neg', a: this.unari() }; }
    if (this.punc('+')) { this.maju(); return this.unari(); }
    return this.primer();
  }
  primer(): Ekspr {
    const t = this.lihat();
    if (this.punc('(')) return this.ekspresiKurung();
    if (t.j === 'var') { this.maju(); return { k: 'var', v: t.v }; }
    if (t.j === 'iri') { this.maju(); return { k: 'term', x: iri(t.v) }; }
    if (t.j === 'pname') {
      this.maju();
      const x = this.pname(t);
      if (this.punc('(') && x.t === 'iri' && x.v.startsWith(GEOF)) { // fungsi GeoSPARQL, mis. geof:distance(?a, ?b, uom:metre)
        this.maju();
        const args: Ekspr[] = [];
        while (!this.punc(')')) {
          args.push(this.ekspresi());
          if (this.punc(',')) this.maju(); else if (!this.punc(')')) throw this.galat('Pisahkan argumen fungsi dengan koma ","');
        }
        this.maju();
        const nama = x.v.slice(GEOF.length);
        if (!['distance', 'area', 'sfWithin', 'sfContains', 'sfIntersects', 'sfDisjoint'].includes(nama)) throw this.galat(`Fungsi geof:${nama} belum didukung (ada: distance, area, sfWithin, sfContains, sfIntersects, sfDisjoint)`, t);
        return { k: 'fn', f: 'GEOF:' + nama, args };
      }
      if (this.punc('(')) { // fungsi cast seperti xsd:integer(?x)
        this.maju(); const a = this.ekspresi(); this.harap(')', 'Kurung ")" kurang');
        return { k: 'fn', f: 'CAST', args: [a, { k: 'term', x }] };
      }
      return { k: 'term', x };
    }
    const l = this.literal();
    if (l) return { k: 'term', x: l };
    if (t.j === 'kata') return this.panggilan();
    if (t.j === 'eof') throw this.galat('Ekspresi belum selesai');
    throw this.galat(`"${t.v}" tidak dikenali di dalam ekspresi`, t);
  }
  panggilan(): Ekspr {
    const t = this.maju();
    const f = t.v.toUpperCase();
    if (f === 'NOT' && this.kata('EXISTS')) { this.maju(); return { k: 'exists', g: this.grup(), negasi: true }; }
    if (f === 'EXISTS') return { k: 'exists', g: this.grup(), negasi: false };
    const AGG = ['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'SAMPLE', 'GROUP_CONCAT'];
    if (AGG.includes(f)) {
      this.harap('(', `${f} ditulis dengan kurung, mis. ${f}(?x)`);
      let distinct = false, arg: Ekspr | null = null, sep = ' ';
      if (this.kata('DISTINCT')) { this.maju(); distinct = true; }
      if (this.punc('*')) { if (f !== 'COUNT') throw this.galat('Tanda * hanya boleh di COUNT(*)'); this.maju(); }
      else arg = this.ekspresi();
      if (f === 'GROUP_CONCAT' && this.punc(';')) {
        this.maju(); this.harapKata('SEPARATOR', 'Tulis: GROUP_CONCAT(?x; SEPARATOR=", ")'); this.harap('=', 'Butuh "=" setelah SEPARATOR');
        const s = this.lihat(); if (s.j !== 'string') throw this.galat('SEPARATOR harus berupa teks'); sep = this.maju().v;
      }
      this.harap(')', `${f}(...) belum ditutup ")"`);
      const node = { k: 'agg' as const, f, arg, distinct, sep, idx: this.agg.length };
      this.agg.push(node);
      return node;
    }
    const FUNGSI = ['STR', 'LANG', 'DATATYPE', 'BOUND', 'REGEX', 'CONTAINS', 'STRSTARTS', 'STRENDS', 'LCASE', 'UCASE', 'STRLEN', 'ISIRI', 'ISURI', 'ISLITERAL', 'ISBLANK', 'ISNUMERIC', 'CONCAT', 'IF', 'COALESCE', 'ABS', 'ROUND', 'CEIL', 'FLOOR', 'LANGMATCHES', 'SUBSTR', 'REPLACE', 'YEAR', 'MONTH', 'DAY', 'IRI', 'URI', 'SAMETERM', 'STRBEFORE', 'STRAFTER'];
    if (!FUNGSI.includes(f)) throw this.galat(`Fungsi "${t.v}" tidak dikenal (atau belum didukung di Tempa).`, t);
    this.harap('(', `Fungsi ${f} harus diikuti kurung "("`);
    const args: Ekspr[] = [];
    while (!this.punc(')')) {
      if (this.lihat().j === 'eof') throw this.galat(`Fungsi ${f}( belum ditutup ")"`);
      args.push(this.ekspresi());
      if (this.punc(',')) this.maju(); else if (!this.punc(')')) throw this.galat('Pisahkan argumen fungsi dengan koma ","');
    }
    this.maju();
    return { k: 'fn', f, args };
  }

  /* ---------- kueri ---------- */
  kueri(): Kueri {
    const q: Kueri = { jenis: 'select', distinct: false, semua: false, proyeksi: [], templat: [], where: { el: [] }, groupBy: [], having: [], orderBy: [], agg: [] };
    if (this.kata('SELECT')) {
      this.maju();
      if (this.kata('DISTINCT') || this.kata('REDUCED')) { q.distinct = this.kata('DISTINCT'); this.maju(); }
      if (this.punc('*')) { this.maju(); q.semua = true; }
      else {
        while (this.lihat().j === 'var' || this.punc('(')) {
          if (this.lihat().j === 'var') q.proyeksi.push({ v: this.maju().v });
          else {
            this.maju();
            const e = this.ekspresi();
            this.harapKata('AS', 'Ekspresi di SELECT harus diberi nama: (ekspresi AS ?nama)');
            const v = this.lihat(); if (v.j !== 'var') throw this.galat('Setelah AS tulis nama variabel, mis. ?jumlah', v);
            this.maju(); this.harap(')', 'Kurung ")" kurang setelah nama variabel');
            q.proyeksi.push({ v: v.v, e });
          }
        }
        if (!q.proyeksi.length) throw this.galat('Setelah SELECT tulis variabel yang ingin ditampilkan (mis. ?nama) atau * untuk semua.');
      }
    } else if (this.kata('ASK')) { this.maju(); q.jenis = 'ask'; }
    else if (this.kata('CONSTRUCT')) {
      this.maju(); q.jenis = 'construct';
      this.harap('{', 'CONSTRUCT butuh templat dalam { }');
      while (!this.punc('}')) { this.blokTriple(q.templat); if (this.punc('.')) this.maju(); if (this.lihat().j === 'eof') throw this.galat('Templat CONSTRUCT belum ditutup "}"'); }
      this.maju();
    } else {
      const t = this.lihat();
      throw this.galat(t.j === 'eof' ? 'Kueri kosong. Mulai dengan SELECT, ASK, CONSTRUCT, atau INSERT DATA.' : `Kueri harus dimulai dengan SELECT, ASK, CONSTRUCT, atau INSERT/DELETE — bukan "${t.v}".`, t);
    }
    if (this.kata('WHERE')) this.maju();
    else if (!this.punc('{')) throw this.galat('Diharapkan WHERE { ... } setelah bagian SELECT.');
    q.where = this.grup();
    if (this.kata('GROUP')) {
      this.maju(); this.harapKata('BY', 'Tulis GROUP BY ?variabel');
      while (this.lihat().j === 'var' || this.punc('(')) q.groupBy.push(this.lihat().j === 'var' ? { k: 'var', v: this.maju().v } : this.ekspresiKurung());
      if (!q.groupBy.length) throw this.galat('Setelah GROUP BY tulis variabel pengelompok, mis. GROUP BY ?desa');
    }
    if (this.kata('HAVING')) { this.maju(); while (this.punc('(')) q.having.push(this.ekspresiKurung()); }
    if (this.kata('ORDER')) {
      this.maju(); this.harapKata('BY', 'Tulis ORDER BY ?variabel');
      for (;;) {
        if (this.kata('ASC') || this.kata('DESC')) { const turun = this.kata('DESC'); this.maju(); q.orderBy.push({ e: this.ekspresiKurung(), turun }); }
        else if (this.lihat().j === 'var') q.orderBy.push({ e: { k: 'var', v: this.maju().v }, turun: false });
        else if (this.punc('(')) q.orderBy.push({ e: this.ekspresiKurung(), turun: false });
        else break;
      }
      if (!q.orderBy.length) throw this.galat('Setelah ORDER BY tulis variabel, mis. ORDER BY DESC(?umur)');
    }
    for (let n = 0; n < 2; n++) {
      if (this.kata('LIMIT')) { this.maju(); const t = this.lihat(); if (t.j !== 'number') throw this.galat('LIMIT butuh angka, mis. LIMIT 5'); this.maju(); q.limit = Math.max(0, parseInt(t.v)); }
      if (this.kata('OFFSET')) { this.maju(); const t = this.lihat(); if (t.j !== 'number') throw this.galat('OFFSET butuh angka'); this.maju(); q.offset = Math.max(0, parseInt(t.v)); }
    }
    if (this.lihat().j !== 'eof') throw this.galat(`Ada teks berlebih setelah kueri selesai: "${this.lihat().v}"`);
    q.agg = this.agg;
    return q;
  }

  pembaruan(): Pembaruan[] {
    const hasil: Pembaruan[] = [];
    for (;;) {
      this.prolog();
      if (this.lihat().j === 'eof') break;
      if ((this.kata('INSERT') || this.kata('DELETE')) && this.kata('DATA', 1)) {
        const k = this.kata('INSERT') ? 'insertData' : 'deleteData';
        this.maju(); this.maju();
        const triples = this.templat('DATA');
        if (triples.some((x) => x.s.t === 'var' || x.o.t === 'var' || (x.p as Simpul).t === 'var')) throw this.galat(`${k === 'insertData' ? 'INSERT' : 'DELETE'} DATA tidak boleh berisi variabel. Pakai DELETE/INSERT … WHERE bila butuh variabel.`);
        hasil.push({ k, triples } as Pembaruan);
      } else if (this.kata('DELETE') || this.kata('INSERT')) {
        let hapus: Pola[] = [], tambah: Pola[] = [];
        if (this.kata('DELETE')) {
          this.maju();
          if (this.kata('WHERE')) { this.maju(); const g = this.grup(); hapus = (g.el.filter((e) => e.k === 'bgp') as { pola: Pola[] }[]).flatMap((e) => e.pola); hasil.push({ k: 'modify', hapus, tambah: [], where: g }); if (this.punc(';')) { this.maju(); continue; } else break; }
          hapus = this.templat('DELETE');
        }
        if (this.kata('INSERT')) { this.maju(); tambah = this.templat('INSERT'); }
        this.harapKata('WHERE', 'Setelah DELETE { } / INSERT { } butuh WHERE { ... }');
        hasil.push({ k: 'modify', hapus, tambah, where: this.grup() });
      } else throw this.galat('Perintah pembaruan harus INSERT DATA, DELETE DATA, atau DELETE/INSERT … WHERE');
      if (this.punc(';')) { this.maju(); continue; }
      if (this.lihat().j !== 'eof') throw this.galat('Pisahkan beberapa perintah pembaruan dengan titik koma ";"');
      break;
    }
    return hasil;
  }
  templat(nama: string): Pola[] {
    this.harap('{', `${nama} butuh kurung kurawal { ... }`);
    const k: Pola[] = [];
    while (!this.punc('}')) {
      if (this.lihat().j === 'eof') throw this.galat(`Blok ${nama} belum ditutup "}"`);
      this.blokTriple(k);
      if (this.punc('.')) this.maju();
    }
    this.maju();
    for (const p of k) if ((p.p as { k?: string }).k) throw this.galat('Property path tidak boleh dipakai di templat INSERT/DELETE');
    return k;
  }
}

/* ============================== EVALUATOR ============================== */
const RINGKAS = 12;
const salinRingkas = (r: Baris[]) => r.slice(0, RINGKAS).map((b) => ({ ...b }));

class Evaluator {
  g: Graf;
  jejak: LangkahJejak[] = [];
  rekam = true;
  semuaSimpul: Term[] | null = null;
  constructor(g: Graf) { this.g = g; }

  catat(l: Omit<LangkahJejak, 'contoh'> & { hasil: Baris[] }) {
    if (!this.rekam) return;
    const { hasil, ...r } = l;
    this.jejak.push({ ...r, contoh: salinRingkas(hasil) });
  }

  /* ---------- pencocokan pola ---------- */
  nilai(s: Simpul, b: Baris): Term | undefined { return s.t === 'var' ? b[s.v] : s; }

  pasanganPath(p: Path, s?: Term, o?: Term): [Term, Term][] {
    switch (p.k) {
      case 'iri': return this.g.cocok(s, p.iri, o).map((t) => [t.s, t.o]);
      case 'inv': return this.pasanganPath(p.p, o, s).map(([a, b]) => [b, a]);
      case 'alt': { const m = new Map<string, [Term, Term]>(); for (const x of p.a) for (const pr of this.pasanganPath(x, s, o)) m.set(kunciTerm(pr[0]) + kunciTerm(pr[1]), pr); return [...m.values()]; }
      case 'seq': {
        let kini: [Term, Term][] = this.pasanganPath(p.a[0], s, undefined);
        for (let k = 1; k < p.a.length; k++) {
          const akhir = k === p.a.length - 1;
          const m = new Map<string, [Term, Term]>();
          for (const [a, b] of kini) for (const [, c] of this.pasanganPath(p.a[k], b, akhir ? o : undefined)) m.set(kunciTerm(a) + kunciTerm(c), [a, c]);
          kini = [...m.values()];
        }
        return kini;
      }
      case 'mod': {
        const hasil = new Map<string, [Term, Term]>();
        const awal: Term[] = s ? [s] : o && p.m !== '+' ? [] : (this.semuaSimpul ??= this.g.simpul());
        if (!s && o) {
          // telusuri mundur dari o
          const inv: Path = { k: 'mod', p: { k: 'inv', p: p.p }, m: p.m };
          return this.pasanganPath(inv, o, undefined).map(([a, b]) => [b, a]);
        }
        for (const mulai of awal) {
          if (p.m !== '+') hasil.set(kunciTerm(mulai) + kunciTerm(mulai), [mulai, mulai]);
          if (p.m === '?') { for (const [, b] of this.pasanganPath(p.p, mulai)) hasil.set(kunciTerm(mulai) + kunciTerm(b), [mulai, b]); continue; }
          const lihat = new Set<string>();
          let antre: Term[] = [mulai];
          while (antre.length) {
            const lanjut: Term[] = [];
            for (const x of antre) for (const [, y] of this.pasanganPath(p.p, x)) {
              const k = kunciTerm(y);
              if (lihat.has(k)) continue;
              lihat.add(k); lanjut.push(y);
              hasil.set(kunciTerm(mulai) + k, [mulai, y]);
            }
            antre = lanjut;
          }
        }
        return [...hasil.values()].filter(([, b]) => !o || samaTerm(b, o));
      }
    }
  }

  triplesPath(p: Path, s: Term, o: Term): Triple[] {
    if (p.k === 'iri') return this.g.cocok(s, p.iri, o);
    // untuk path kompleks: sorot semua triple berpredikat yang terlibat di antara simpul jalur
    const pred = new Set<string>();
    const kumpul = (x: Path) => { if (x.k === 'iri') pred.add(x.iri.v); else if (x.k === 'inv' || x.k === 'mod') kumpul(x.p); else x.a.forEach(kumpul); };
    kumpul(p);
    return this.g.triples.filter((t) => pred.has(t.p.v)).slice(0, 40);
  }

  cocokPola(pola: Pola, masuk: Baris[], tersentuh: Triple[]): Baris[] {
    const keluar: Baris[] = [];
    for (const b of masuk) {
      const s = this.nilai(pola.s, b);
      const o = this.nilai(pola.o, b);
      const pp = pola.p as Simpul | Path;
      if ('k' in pp) {
        for (const [a, c] of this.pasanganPath(pp, s, o)) {
          const n = { ...b };
          if (!ikat(n, pola.s, a) || !ikat(n, pola.o, c)) continue;
          keluar.push(n);
          if (tersentuh.length < 60) tersentuh.push(...this.triplesPath(pp, a, c).slice(0, 4));
          if (keluar.length > MAKS_BARIS) throw new GalatRDF(`Hasil sementara melebihi ${MAKS_BARIS} baris — tambahkan pola yang lebih spesifik.`, pola.baris, 1);
        }
      } else {
        const p = this.nilai(pp, b);
        if (p && p.t !== 'iri') continue;
        for (const t of this.g.cocok(s, p, o)) {
          const n = { ...b };
          if (!ikat(n, pola.s, t.s) || !ikat(n, pp, t.p) || !ikat(n, pola.o, t.o)) continue;
          keluar.push(n);
          if (tersentuh.length < 200) tersentuh.push(t);
          if (keluar.length > MAKS_BARIS) throw new GalatRDF(`Hasil sementara melebihi ${MAKS_BARIS} baris — tambahkan pola yang lebih spesifik.`, pola.baris, 1);
        }
      }
    }
    return keluar;
  }

  /* ---------- grup ---------- */
  grup(g: Grup, masuk: Baris[]): Baris[] {
    let kini = masuk;
    const filter: Extract<Elemen, { k: 'filter' }>[] = [];
    for (const e of g.el) {
      switch (e.k) {
        case 'bgp':
          for (const p of e.pola) {
            const sebelum = kini.length;
            const tersentuh: Triple[] = [];
            kini = this.cocokPola(p, kini, tersentuh);
            this.catat({ jenis: 'pola', baris: p.baris, teks: teksPola(p), keterangan: '', sebelum, sesudah: kini.length, hasil: kini, triples: unik(tersentuh) });
          }
          break;
        case 'filter': filter.push(e); break;
        case 'optional': {
          const sebelum = kini.length;
          const simpanRekam = this.rekam; this.rekam = false;
          const hasil: Baris[] = [];
          const tersentuh: Triple[] = [];
          for (const b of kini) {
            const ext = this.grupDenganFilter(e.g, [b]);
            if (ext.length) { hasil.push(...ext); } else hasil.push(b);
          }
          this.rekam = simpanRekam;
          for (const b of hasil) for (const el of e.g.el) if (el.k === 'bgp') for (const p of el.pola) {
            const s = this.nilai(p.s, b), o = this.nilai(p.o, b), pr = p.p as Simpul;
            if (s && o && !('k' in pr)) { const pv = this.nilai(pr, b); tersentuh.push(...this.g.cocok(s, pv, o)); }
          }
          kini = hasil;
          this.catat({ jenis: 'optional', baris: e.baris, teks: 'OPTIONAL { … }', keterangan: '', sebelum, sesudah: kini.length, hasil: kini, triples: unik(tersentuh) });
          break;
        }
        case 'union': {
          const sebelum = kini.length;
          const simpanRekam = this.rekam; this.rekam = false;
          const hasil: Baris[] = [];
          for (const cabang of e.gs) hasil.push(...this.grupDenganFilter(cabang, kini));
          this.rekam = simpanRekam;
          kini = hasil;
          this.catat({ jenis: 'union', baris: e.baris, teks: '{ … } UNION { … }', keterangan: '', sebelum, sesudah: kini.length, hasil: kini, triples: [] });
          break;
        }
        case 'minus': {
          const sebelum = kini.length;
          const simpanRekam = this.rekam; this.rekam = false;
          const kanan = this.grupDenganFilter(e.g, [{}]);
          this.rekam = simpanRekam;
          kini = kini.filter((b) => !kanan.some((k) => { const bersama = Object.keys(k).filter((v) => v in b); return bersama.length > 0 && bersama.every((v) => samaTerm(b[v], k[v])); }));
          this.catat({ jenis: 'minus', baris: e.baris, teks: 'MINUS { … }', keterangan: '', sebelum, sesudah: kini.length, hasil: kini, triples: [] });
          break;
        }
        case 'bind': {
          const sebelum = kini.length;
          kini = kini.map((b) => { const x = this.evalAman(e.e, b); return x ? { ...b, [e.v]: x } : b; });
          this.catat({ jenis: 'bind', baris: e.baris, teks: e.teks, keterangan: '', sebelum, sesudah: kini.length, hasil: kini, triples: [] });
          break;
        }
        case 'values': {
          const sebelum = kini.length;
          const hasil: Baris[] = [];
          for (const b of kini) for (const r of e.baris) {
            const n = { ...b }; let ok = true;
            e.vars.forEach((v, k) => { const x = r[k]; if (!x) return; if (n[v] && !samaTerm(n[v], x)) ok = false; else n[v] = x; });
            if (ok) hasil.push(n);
          }
          kini = hasil;
          this.catat({ jenis: 'values', baris: 0, teks: 'VALUES', keterangan: '', sebelum, sesudah: kini.length, hasil: kini, triples: [] });
          break;
        }
        case 'grup': kini = this.grupDenganFilter(e.g, kini); break;
      }
    }
    for (const f of filter) {
      const sebelum = kini.length;
      kini = kini.filter((b) => ebv(this.evalAman(f.e, b)));
      this.catat({ jenis: 'filter', baris: f.baris, teks: f.teks, keterangan: '', sebelum, sesudah: kini.length, hasil: kini, triples: [] });
    }
    return kini;
  }
  grupDenganFilter(g: Grup, masuk: Baris[]) { return this.grup(g, masuk); }

  /* ---------- ekspresi ---------- */
  evalAman(e: Ekspr, b: Baris, grup?: Baris[]): Term | undefined {
    try { return this.eval(e, b, grup); } catch (x) { if (x instanceof GalatTipe) return undefined; throw x; }
  }
  eval(e: Ekspr, b: Baris, grup?: Baris[]): Term {
    switch (e.k) {
      case 'term': return e.x;
      case 'var': { const x = b[e.v]; if (!x) throw new GalatTipe(); return x; }
      case 'not': return bool(!ebv(this.eval(e.a, b, grup)));
      case 'neg': { const n = angka(this.eval(e.a, b, grup)); return num(-n); }
      case 'in': {
        const a = this.eval(e.a, b, grup);
        const ada = e.daftar.some((d) => { const x = this.evalAman(d, b, grup); return !!x && setara(a, x); });
        return bool(e.negasi ? !ada : ada);
      }
      case 'exists': {
        const simpan = this.rekam; this.rekam = false;
        const ada = this.grup(e.g, [b]).length > 0;
        this.rekam = simpan;
        return bool(e.negasi ? !ada : ada);
      }
      case 'agg': {
        const baris = grup ?? [b];
        let nilai: Term[] = e.arg ? baris.map((r) => this.evalAman(e.arg!, r)).filter((x): x is Term => !!x) : baris.map(() => lit('1', XSD + 'integer'));
        if (e.distinct) { const m = new Map<string, Term>(); for (const x of nilai) m.set(e.arg ? kunciTerm(x) : JSON.stringify(x), x); nilai = [...m.values()]; if (!e.arg) nilai = unikBaris(baris).map(() => lit('1', XSD + 'integer')); }
        switch (e.f) {
          case 'COUNT': return lit(String(nilai.length), XSD + 'integer');
          case 'SUM': { let s = 0; let des = false; for (const x of nilai) { s += angka(x); if (x.t === 'lit' && x.dt !== XSD + 'integer') des = true; } return num(s, des); }
          case 'AVG': { if (!nilai.length) return lit('0', XSD + 'integer'); const s = nilai.reduce((a, x) => a + angka(x), 0); return num(s / nilai.length, true); }
          case 'MIN': case 'MAX': {
            if (!nilai.length) throw new GalatTipe();
            return nilai.reduce((m, x) => (bandingkan(x, m) * (e.f === 'MIN' ? 1 : -1) < 0 ? x : m));
          }
          case 'SAMPLE': if (!nilai.length) throw new GalatTipe(); return nilai[0];
          case 'GROUP_CONCAT': return lit(nilai.map((x) => x.v).join(e.sep));
        }
        throw new GalatTipe();
      }
      case 'op': {
        if (e.op === '||') { const a = this.evalAman(e.a, b, grup), c = this.evalAman(e.b, b, grup); if ((a && ebv(a)) || (c && ebv(c))) return bool(true); if (!a || !c) throw new GalatTipe(); return bool(false); }
        if (e.op === '&&') { const a = this.evalAman(e.a, b, grup), c = this.evalAman(e.b, b, grup); if ((a && !ebv(a)) || (c && !ebv(c))) return bool(false); if (!a || !c) throw new GalatTipe(); return bool(true); }
        const a = this.eval(e.a, b, grup), c = this.eval(e.b, b, grup);
        switch (e.op) {
          case '=': return bool(setara(a, c));
          case '!=': return bool(!setara(a, c));
          case '<': return bool(bandingkanKetat(a, c) < 0);
          case '>': return bool(bandingkanKetat(a, c) > 0);
          case '<=': return bool(bandingkanKetat(a, c) <= 0);
          case '>=': return bool(bandingkanKetat(a, c) >= 0);
          case '+': return num(angka(a) + angka(c), desimal(a, c));
          case '-': return num(angka(a) - angka(c), desimal(a, c));
          case '*': return num(angka(a) * angka(c), desimal(a, c));
          case '/': { const p = angka(c); if (p === 0) throw new GalatTipe(); return num(angka(a) / p, true); }
        }
        throw new GalatTipe();
      }
      case 'fn': return this.fungsi(e.f, e.args, b, grup);
    }
  }

  fungsi(f: string, args: Ekspr[], b: Baris, grup?: Baris[]): Term {
    const ev = (k: number) => this.eval(args[k], b, grup);
    const s = (k: number) => { const x = ev(k); if (x.t === 'blank') throw new GalatTipe(); return x.v; };
    switch (f) {
      case 'BOUND': { const a = args[0]; if (a.k !== 'var') throw new GalatTipe(); return bool(!!b[a.v]); }
      case 'IF': return ebv(ev(0)) ? ev(1) : ev(2);
      case 'COALESCE': { for (const a of args) { const x = this.evalAman(a, b, grup); if (x) return x; } throw new GalatTipe(); }
      case 'STR': return lit(s(0));
      case 'LANG': { const x = ev(0); if (x.t !== 'lit') throw new GalatTipe(); return lit(x.lang ?? ''); }
      case 'DATATYPE': { const x = ev(0); if (x.t !== 'lit') throw new GalatTipe(); return iri(x.dt); }
      case 'LANGMATCHES': { const t = s(0).toLowerCase(), r = s(1).toLowerCase(); return bool(r === '*' ? t !== '' : t === r || t.startsWith(r + '-')); }
      case 'ISIRI': case 'ISURI': return bool(ev(0).t === 'iri');
      case 'ISLITERAL': return bool(ev(0).t === 'lit');
      case 'ISBLANK': return bool(ev(0).t === 'blank');
      case 'ISNUMERIC': return bool(literalAngka(ev(0)));
      case 'SAMETERM': return bool(samaTerm(ev(0), ev(1)));
      case 'IRI': case 'URI': return iri(s(0));
      case 'REGEX': {
        const flag = args[2] ? s(2) : '';
        let re: RegExp;
        try { re = new RegExp(s(1), flag.replace(/[^imsx]/g, '').replace('x', '')); } catch { throw new GalatTipe(); }
        if (s(1).length > 200) throw new GalatTipe();
        return bool(re.test(s(0)));
      }
      case 'CONTAINS': return bool(s(0).includes(s(1)));
      case 'STRSTARTS': return bool(s(0).startsWith(s(1)));
      case 'STRENDS': return bool(s(0).endsWith(s(1)));
      case 'STRBEFORE': { const a = s(0), c = s(1); const k = a.indexOf(c); return lit(k < 0 ? '' : a.slice(0, k)); }
      case 'STRAFTER': { const a = s(0), c = s(1); const k = a.indexOf(c); return lit(k < 0 ? '' : a.slice(k + c.length)); }
      case 'LCASE': { const x = ev(0); return x.t === 'lit' ? { ...x, v: x.v.toLowerCase() } : lit(s(0).toLowerCase()); }
      case 'UCASE': { const x = ev(0); return x.t === 'lit' ? { ...x, v: x.v.toUpperCase() } : lit(s(0).toUpperCase()); }
      case 'STRLEN': return lit(String([...s(0)].length), XSD + 'integer');
      case 'SUBSTR': { const a = [...s(0)]; const m = Math.round(angka(ev(1))) - 1; const n = args[2] ? Math.round(angka(ev(2))) : a.length; return lit(a.slice(Math.max(0, m), Math.max(0, m) + n).join('')); }
      case 'REPLACE': { try { return lit(s(0).replace(new RegExp(s(1), 'g' + (args[3] ? s(3).replace(/[^ims]/g, '') : '')), s(2))); } catch { throw new GalatTipe(); } }
      case 'CONCAT': return lit(args.map((_, k) => s(k)).join(''));
      case 'ABS': return num(Math.abs(angka(ev(0))), desimal(ev(0), ev(0)));
      case 'ROUND': return num(Math.round(angka(ev(0))));
      case 'CEIL': return num(Math.ceil(angka(ev(0))));
      case 'FLOOR': return num(Math.floor(angka(ev(0))));
      case 'YEAR': case 'MONTH': case 'DAY': {
        const m = /^(-?\d{4})-(\d{2})-(\d{2})/.exec(s(0)); if (!m) throw new GalatTipe();
        return lit(String(parseInt(m[f === 'YEAR' ? 1 : f === 'MONTH' ? 2 : 3], 10)), XSD + 'integer');
      }
      case 'GEOF:distance': case 'GEOF:area': case 'GEOF:sfWithin': case 'GEOF:sfContains': case 'GEOF:sfIntersects': case 'GEOF:sfDisjoint': {
        const geo = (k: number): Geometri => { const x = ev(k); if (x.t !== 'lit') throw new GalatTipe(); try { return uraiWKT(x.v); } catch { throw new GalatTipe(); } };
        const uom = (k: number) => { if (!args[k]) return undefined; const x = ev(k); if (x.t !== 'iri') throw new GalatTipe(); return x.v; };
        const bulat = (n: number) => num(Math.round(n * 1000) / 1000, true);
        try {
          switch (f) {
            case 'GEOF:distance': return bulat(jarak(geo(0), geo(1)) * satuan(uom(2), 1));
            case 'GEOF:area': return bulat(luas(geo(0)) * satuan(uom(1), 2));
            case 'GEOF:sfWithin': return bool(sfWithin(geo(0), geo(1)));
            case 'GEOF:sfContains': return bool(sfWithin(geo(1), geo(0)));
            case 'GEOF:sfIntersects': return bool(sfIntersects(geo(0), geo(1)));
            default: return bool(!sfIntersects(geo(0), geo(1)));
          }
        } catch (e) { if (e instanceof GalatTipe) throw e; throw new GalatTipe(); }
      }
      case 'CAST': {
        const x = ev(0), dt = (ev(1) as IRI).v;
        if (dt === XSD + 'integer') { const n = Number(x.v); if (!Number.isFinite(n)) throw new GalatTipe(); return lit(String(Math.trunc(n)), dt); }
        if (dt === XSD + 'decimal' || dt === XSD + 'double') { const n = Number(x.v); if (!Number.isFinite(n)) throw new GalatTipe(); return lit(String(n), dt); }
        if (dt === XSD_STRING) return lit(x.v);
        return lit(x.v, dt);
      }
    }
    throw new GalatTipe();
  }
}

/* ---------- utilitas evaluasi ---------- */
class GalatTipe extends Error {}
function ikat(b: Baris, s: Simpul | Path, x: Term): boolean {
  if ('k' in s) return true;
  if (s.t !== 'var') return true;
  const ada = b[s.v];
  if (ada) return samaTerm(ada, x);
  b[s.v] = x;
  return true;
}
const bool = (v: boolean): Literal => lit(String(v), XSD + 'boolean');
function num(n: number, desimalPaksa = false): Literal {
  if (!Number.isFinite(n)) throw new GalatTipe();
  if (!desimalPaksa && Number.isInteger(n)) return lit(String(n), XSD + 'integer');
  return lit(String(Math.round(n * 1e10) / 1e10), XSD + 'decimal');
}
const desimal = (a: Term, b: Term) => [a, b].some((x) => x.t === 'lit' && literalAngka(x) && x.dt !== XSD + 'integer');
function angka(x: Term): number { const n = nilaiAngka(x); if (n === null) throw new GalatTipe(); return n; }
function ebv(x: Term | undefined): boolean {
  if (!x) return false;
  if (x.t !== 'lit') throw new GalatTipe();
  if (x.dt === XSD + 'boolean') return x.v === 'true' || x.v === '1';
  if (literalAngka(x)) return Number(x.v) !== 0 && !Number.isNaN(Number(x.v));
  if (x.dt === XSD_STRING || x.dt === RDF_LANGSTRING) return x.v.length > 0;
  throw new GalatTipe();
}
function setara(a: Term, b: Term): boolean {
  if (literalAngka(a) && literalAngka(b)) return Number(a.v) === Number(b.v);
  return samaTerm(a, b);
}
/** Pembanding untuk ORDER BY: total (tidak pernah galat). */
function bandingkan(a: Term | undefined, b: Term | undefined): number {
  if (!a && !b) return 0; if (!a) return -1; if (!b) return 1;
  const urut = (x: Term) => (x.t === 'blank' ? 0 : x.t === 'iri' ? 1 : 2);
  if (urut(a) !== urut(b)) return urut(a) - urut(b);
  const na = nilaiAngka(a), nb = nilaiAngka(b);
  if (na !== null && nb !== null) return na - nb;
  return a.v < b.v ? -1 : a.v > b.v ? 1 : 0;
}
/** Pembanding untuk < > di FILTER: tipe harus sebanding. */
function bandingkanKetat(a: Term, b: Term): number {
  const na = nilaiAngka(a), nb = nilaiAngka(b);
  if (na !== null && nb !== null) return na - nb;
  if (a.t === 'lit' && b.t === 'lit' && !literalAngka(a) && !literalAngka(b)) return a.v < b.v ? -1 : a.v > b.v ? 1 : 0;
  throw new GalatTipe();
}
const unik = (ts: Triple[]) => { const m = new Map<string, Triple>(); for (const t of ts) m.set(kunciTerm(t.s) + kunciTerm(t.p) + kunciTerm(t.o), t); return [...m.values()]; };
const kunciBaris = (b: Baris, vars?: string[]) => (vars ?? Object.keys(b).sort()).map((v) => (b[v] ? kunciTerm(b[v]) : '∅')).join('|');
const unikBaris = (r: Baris[], vars?: string[]) => { const m = new Map<string, Baris>(); for (const b of r) { const k = kunciBaris(b, vars); if (!m.has(k)) m.set(k, b); } return [...m.values()]; };
function teksPola(p: Pola): string { return p.teks.replace(/\s+/g, ' ').trim(); }
const varTerlihat = (v: string) => !v.startsWith('_b');

function kumpulkanVar(g: Grup, set: Set<string>) {
  for (const e of g.el) {
    if (e.k === 'bgp') for (const p of e.pola) for (const s of [p.s, p.p, p.o]) { if (!('k' in s) && s.t === 'var' && varTerlihat(s.v)) set.add(s.v); }
    if (e.k === 'optional' || e.k === 'grup' || e.k === 'minus') { if (e.k !== 'minus') kumpulkanVar(e.g, set); }
    if (e.k === 'union') e.gs.forEach((x) => kumpulkanVar(x, set));
    if (e.k === 'bind') set.add(e.v);
    if (e.k === 'values') e.vars.forEach((v) => set.add(v));
  }
}

function instansiasi(templat: Pola[], baris: Baris[], tambahan: Triple[], nomor: { n: number }) {
  for (const b of baris) {
    const blankBaru = new Map<string, Term>();
    const nilai = (s: Simpul): Term | undefined => {
      if (s.t !== 'var') return s;
      if (s.v.startsWith('_b')) { if (!blankBaru.has(s.v)) blankBaru.set(s.v, blank(`n${++nomor.n}`)); return blankBaru.get(s.v); }
      return b[s.v];
    };
    for (const p of templat) {
      const s = nilai(p.s), pr = nilai(p.p as Simpul), o = nilai(p.o);
      if (!s || !pr || !o || pr.t !== 'iri' || s.t === 'lit') continue;
      tambahan.push({ s, p: pr, o });
    }
  }
}

/* ============================== API ============================== */
export function adalahPembaruan(teks: string): boolean {
  const tanpaKomentar = teks.replace(/#[^\n]*/g, '').replace(/PREFIX\s+\S*:\s*<[^>]*>/gi, '').trim();
  return /^(INSERT|DELETE)\b/i.test(tanpaKomentar);
}

/** Jalankan kueri/pembaruan SPARQL pada graf. Graf TIDAK diubah; pembaruan mengembalikan graf baru. */
export function jalankanSparql(teks: string, graf: Graf): HasilSparql {
  const p = new Parser(teks, {});
  p.prolog();
  if (p.kata('INSERT') || p.kata('DELETE')) {
    p.i = 0;
    const ops = p.pembaruan();
    const g = graf.salin();
    g.prefiks = { ...graf.prefiks, ...p.prefiks };
    const ditambah: Triple[] = [], dihapus: Triple[] = [];
    const nomor = { n: 0 };
    for (const op of ops) {
      if (op.k === 'insertData') { const t: Triple[] = []; instansiasi(op.triples, [{}], t, nomor); for (const x of t) if (g.tambah(x)) ditambah.push(x); }
      else if (op.k === 'deleteData') { const t: Triple[] = []; instansiasi(op.triples, [{}], t, nomor); for (const x of t) if (g.hapus(x)) dihapus.push(x); }
      else {
        const ev = new Evaluator(g); ev.rekam = false;
        const baris = ev.grup(op.where, [{}]);
        const h: Triple[] = [], t: Triple[] = [];
        instansiasi(op.hapus, baris, h, nomor);
        instansiasi(op.tambah, baris, t, nomor);
        for (const x of h) if (g.hapus(x)) dihapus.push(x);
        for (const x of t) if (g.tambah(x)) ditambah.push(x);
      }
    }
    return { jenis: 'update', ditambah, dihapus, graf: g, prefiks: g.prefiks };
  }
  const q = p.kueri();
  const prefiks = { ...graf.prefiks, ...p.prefiks };
  const ev = new Evaluator(graf);
  let baris = ev.grup(q.where, [{}]);

  if (q.jenis === 'ask') return { jenis: 'ask', nilai: baris.length > 0, jejak: ev.jejak, prefiks };
  if (q.jenis === 'construct') {
    const t: Triple[] = [];
    instansiasi(q.templat, baris, t, { n: 0 });
    return { jenis: 'construct', triples: unik(t), jejak: ev.jejak, prefiks };
  }

  // Agregasi
  const adaAgg = q.agg.length > 0 || q.groupBy.length > 0;
  if (adaAgg) {
    const sebelum = baris.length;
    const kelompok = new Map<string, { kunci: Baris; isi: Baris[] }>();
    for (const b of baris) {
      const kunci: Baris = {};
      const k = q.groupBy.map((e, n) => { const x = ev.evalAman(e, b); if (x) kunci[e.k === 'var' ? e.v : `_g${n}`] = x; return x ? kunciTerm(x) : '∅'; }).join('|');
      if (!kelompok.has(k)) kelompok.set(k, { kunci, isi: [] });
      kelompok.get(k)!.isi.push(b);
    }
    if (!q.groupBy.length && !kelompok.size) kelompok.set('', { kunci: {}, isi: [] });
    const hasil: Baris[] = [];
    for (const { kunci, isi } of kelompok.values()) {
      const r: Baris = { ...kunci };
      for (const pr of q.proyeksi) {
        if (pr.e) { const x = ev.evalAman(pr.e, isi[0] ?? {}, isi); if (x) r[pr.v] = x; }
        else if (!(pr.v in kunci)) throw new GalatRDF(`Variabel ?${pr.v} ada di SELECT tapi tidak ada di GROUP BY. Saat memakai agregat, setiap variabel biasa di SELECT harus ikut GROUP BY.`, 1, 1);
      }
      if (q.having.every((h) => ebv(ev.evalAman(h, isi[0] ?? {}, isi)))) hasil.push(r);
    }
    baris = hasil;
    ev.catat({ jenis: 'agregat', baris: 0, teks: q.groupBy.length ? 'GROUP BY …' : 'agregat', keterangan: '', sebelum, sesudah: baris.length, hasil: baris, triples: [] });
  } else {
    for (const pr of q.proyeksi) if (pr.e) baris = baris.map((b) => { const x = ev.evalAman(pr.e!, b); return x ? { ...b, [pr.v]: x } : b; });
  }

  if (q.orderBy.length) {
    const sebelum = baris.length;
    baris = [...baris].sort((a, b) => { for (const u of q.orderBy) { const c = bandingkan(ev.evalAman(u.e, a), ev.evalAman(u.e, b)); if (c) return u.turun ? -c : c; } return 0; });
    ev.catat({ jenis: 'urut', baris: 0, teks: 'ORDER BY', keterangan: '', sebelum, sesudah: baris.length, hasil: baris, triples: [] });
  }
  const set = new Set<string>();
  if (q.semua) kumpulkanVar(q.where, set);
  const vars = q.semua ? [...set] : q.proyeksi.map((x) => x.v);
  baris = baris.map((b) => { const r: Baris = {}; for (const v of vars) if (b[v]) r[v] = b[v]; return r; });
  if (q.distinct) {
    const sebelum = baris.length;
    baris = unikBaris(baris, vars);
    ev.catat({ jenis: 'distinct', baris: 0, teks: 'DISTINCT', keterangan: '', sebelum, sesudah: baris.length, hasil: baris, triples: [] });
  }
  if (q.offset !== undefined || q.limit !== undefined) {
    const sebelum = baris.length;
    const o = q.offset ?? 0;
    baris = baris.slice(o, q.limit !== undefined ? o + q.limit : undefined);
    ev.catat({ jenis: 'batas', baris: 0, teks: [q.limit !== undefined ? `LIMIT ${q.limit}` : '', q.offset ? `OFFSET ${q.offset}` : ''].filter(Boolean).join(' '), keterangan: '', sebelum, sesudah: baris.length, hasil: baris, triples: [] });
  }
  const terpotong = baris.length > 500;
  return { jenis: 'select', vars, baris: baris.slice(0, 500), jejak: ev.jejak, prefiks, terpotong };
}

/** Inferensi RDFS sederhana (subClassOf, subPropertyOf, domain, range) sampai titik tetap. */
export function inferensiRDFS(graf: Graf): Graf {
  const g = graf.salin();
  const R = 'http://www.w3.org/2000/01/rdf-schema#';
  const SUBC = R + 'subClassOf', SUBP = R + 'subPropertyOf', DOM = R + 'domain', RAN = R + 'range';
  const tipe = iri(RDF_TYPE);
  for (let putaran = 0; putaran < 20; putaran++) {
    const baru: Triple[] = [];
    const semua = g.triples;
    const sub = semua.filter((t) => t.p.v === SUBC);
    const subp = semua.filter((t) => t.p.v === SUBP);
    for (const a of sub) for (const b of sub) if (samaTerm(a.o, b.s)) baru.push({ s: a.s, p: a.p, o: b.o, inferensi: true });
    for (const a of subp) for (const b of subp) if (samaTerm(a.o, b.s)) baru.push({ s: a.s, p: a.p, o: b.o, inferensi: true });
    for (const t of semua) {
      if (t.p.v === RDF_TYPE) for (const s of sub) if (samaTerm(t.o, s.s)) baru.push({ s: t.s, p: tipe, o: s.o, inferensi: true });
      for (const s of subp) if (samaTerm(t.p, s.s) && s.o.t === 'iri') baru.push({ s: t.s, p: s.o, o: t.o, inferensi: true });
      for (const d of semua) {
        if (d.p.v === DOM && samaTerm(d.s, t.p)) baru.push({ s: t.s, p: tipe, o: d.o, inferensi: true });
        if (d.p.v === RAN && samaTerm(d.s, t.p) && t.o.t !== 'lit') baru.push({ s: t.o, p: tipe, o: d.o, inferensi: true });
      }
    }
    let tambah = 0;
    for (const t of baru) if (g.tambah(t)) tambah++;
    if (!tambah) break;
  }
  return g;
}

export { varTerlihat };
