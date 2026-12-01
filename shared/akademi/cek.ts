/** Pemeriksa latihan Akademi (Turtle & SPARQL). Murni fungsi — dipakai tampilan dan tes otomatis. */
import { parseTurtle } from '../rdf/turtle.ts';
import { inferensiRDFS, jalankanSparql, type HasilSparql } from '../rdf/sparql.ts';
import { GalatRDF, Graf, kunciTerm, literalAngka, type Term, type Triple } from '../rdf/model.ts';
import type { Langkah } from './tipe.ts';

export type HasilCek = { pesan: string; ok: boolean };
type LatTurtle = Extract<Langkah, { jenis: 'latihan'; mode: 'turtle' }>;
type LatSparql = Extract<Langkah, { jenis: 'latihan'; mode: 'sparql' }>;

const kepalaPrefiks = (ttl: string) => ttl.split('\n').filter((b) => /^\s*(@prefix|PREFIX)\b/i.test(b)).join('\n');

/** Cocokkan pola (blank node di pola = variabel) ke graf, dengan backtracking. */
function polaAda(pola: Triple[], g: Graf): boolean {
  const ikat = new Map<string, Term>();
  const cocokTerm = (p: Term, x: Term): boolean => {
    if (p.t !== 'blank') return kunciTerm(p) === kunciTerm(x) || (literalAngka(p) && literalAngka(x) && Number(p.v) === Number(x.v));
    const ada = ikat.get(p.v);
    return ada ? kunciTerm(ada) === kunciTerm(x) : true;
  };
  const coba = (k: number): boolean => {
    if (k === pola.length) return true;
    const t = pola[k];
    for (const c of g.triples) {
      if (c.p.v !== t.p.v || !cocokTerm(t.s, c.s) || !cocokTerm(t.o, c.o)) continue;
      const baru: string[] = [];
      for (const [p, x] of [[t.s, c.s], [t.o, c.o]] as const) if (p.t === 'blank' && !ikat.has(p.v)) { ikat.set(p.v, x); baru.push(p.v); }
      if (coba(k + 1)) return true;
      for (const b of baru) ikat.delete(b);
    }
    return false;
  };
  return coba(0);
}

export function cekTurtle(l: LatTurtle, kode: string): { hasil: HasilCek[]; galat: GalatRDF | null; graf: Graf } {
  let graf: Graf;
  try { graf = parseTurtle(kode).graf; }
  catch (e) { return { hasil: l.cek.map((c) => ({ pesan: c.pesan, ok: false })), galat: e instanceof GalatRDF ? e : new GalatRDF(String(e), 1, 1), graf: new Graf() }; }
  const kepala = kepalaPrefiks(l.solusi);
  const hasil = l.cek.map((c) => {
    let ok = true;
    if (c.re && !new RegExp(c.re, 'm').test(kode.replace(/(^|\s)#[^\n]*/g, '$1'))) ok = false;
    if (ok && c.minimal !== undefined && graf.ukuran < c.minimal) ok = false;
    if (ok && c.ada) ok = polaAda(parseTurtle(kepala + '\n' + c.ada).graf.triples, graf);
    if (ok && c.tidak) ok = !parseTurtle(kepala + '\n' + c.tidak).graf.triples.some((t) => polaAda([t], graf));
    return { pesan: c.pesan, ok };
  });
  return { hasil, galat: null, graf };
}

export function grafLatihan(data: string, inferensi?: boolean): Graf {
  const g = parseTurtle(data).graf;
  return inferensi ? inferensiRDFS(g) : g;
}

const kunciNilai = (x: Term | undefined) => (!x ? '∅' : literalAngka(x) ? `#${Number(x.v)}` : kunciTerm(x));

function permutasi(n: number): number[][] {
  if (n <= 1) return [[0].slice(0, n)];
  const hasil: number[][] = [];
  const isi = (a: number[], sisa: number[]) => { if (!sisa.length) { hasil.push(a); return; } sisa.forEach((x, i) => isi([...a, x], sisa.filter((_, k) => k !== i))); };
  isi([], Array.from({ length: n }, (_, i) => i));
  return hasil;
}

export type HasilCekSparql = { ok: boolean; cek: HasilCek[]; pengguna: HasilSparql | null; solusi: HasilSparql | null; galat: GalatRDF | null };

export function cekSparql(l: LatSparql, kueri: string, graf?: Graf): HasilCekSparql {
  const g = graf ?? grafLatihan(l.data, l.inferensi);
  const solusi = jalankanSparql(l.solusi, g);
  let pengguna: HasilSparql;
  try { pengguna = jalankanSparql(kueri, g); }
  catch (e) { return { ok: false, cek: [{ pesan: 'Kueri bisa dijalankan tanpa galat', ok: false }], pengguna: null, solusi, galat: e instanceof GalatRDF ? e : new GalatRDF(String(e), 1, 1) }; }
  const cek: HasilCek[] = [{ pesan: 'Kueri bisa dijalankan tanpa galat', ok: true }];
  const tanpaKomentar = kueri.replace(/(^|\s)#[^\n]*/g, '$1');
  for (const w of l.wajib ?? []) cek.push({ pesan: w.pesan, ok: new RegExp(w.re, 'i').test(tanpaKomentar) });

  if (solusi.jenis === 'update') {
    const sama = pengguna.jenis === 'update' && pengguna.graf.ukuran === solusi.graf.ukuran && solusi.graf.triples.every((t) => polaAda([t], pengguna.graf));
    cek.push({ pesan: 'Jenis perintah sesuai (pembaruan data)', ok: pengguna.jenis === 'update' });
    cek.push({ pesan: `Isi graf setelah pembaruan sama dengan yang diharapkan (${solusi.graf.ukuran} triple)`, ok: sama });
  } else if (solusi.jenis === 'ask') {
    cek.push({ pesan: 'Memakai bentuk ASK (jawaban ya/tidak)', ok: pengguna.jenis === 'ask' });
    cek.push({ pesan: `Jawaban bernilai ${solusi.nilai}`, ok: pengguna.jenis === 'ask' && pengguna.nilai === solusi.nilai });
  } else if (solusi.jenis === 'select') {
    const okJenis = pengguna.jenis === 'select';
    cek.push({ pesan: 'Memakai SELECT', ok: okJenis });
    if (pengguna.jenis === 'select') {
      const nk = solusi.vars.length;
      const okKolom = pengguna.vars.length === nk;
      cek.push({ pesan: `Menampilkan ${nk} kolom`, ok: okKolom });
      cek.push({ pesan: `Menghasilkan ${solusi.baris.length} baris`, ok: pengguna.baris.length === solusi.baris.length });
      let okIsi = false, okUrut = false;
      if (okKolom) {
        const target = solusi.baris.map((b) => solusi.vars.map((v) => kunciNilai(b[v])).join('|'));
        for (const p of permutasi(nk)) {
          const milik = pengguna.baris.map((b) => p.map((k) => kunciNilai(b[pengguna.vars[k]])).join('|'));
          const urutA = [...milik].sort(), urutB = [...target].sort();
          if (urutA.length === urutB.length && urutA.every((x, i) => x === urutB[i])) {
            okIsi = true;
            if (milik.every((x, i) => x === target[i])) { okUrut = true; break; }
          }
        }
      }
      cek.push({ pesan: 'Isi setiap baris sama dengan yang diharapkan', ok: okIsi });
      if (l.urut) cek.push({ pesan: 'Urutan baris sesuai', ok: okUrut });
    }
  } else {
    cek.push({ pesan: 'Memakai CONSTRUCT', ok: pengguna.jenis === 'construct' });
    const sama = pengguna.jenis === 'construct' && pengguna.triples.length === solusi.triples.length && solusi.triples.every((t) => polaAda([t], new Graf(pengguna.triples)));
    cek.push({ pesan: `Membentuk ${solusi.triples.length} triple yang diharapkan`, ok: sama });
  }
  return { ok: cek.every((c) => c.ok), cek, pengguna, solusi, galat: null };
}
