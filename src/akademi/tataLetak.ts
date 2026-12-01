/** Tata letak graf RDF (murni, tanpa React) — force-directed deterministik. */
import { kunciTerm, kunciTriple, labelSimpul, tampilTerm, type Term, type Triple } from '../../shared/rdf/model.ts';

export type SimpulViz = { id: string; label: string; jenis: 'iri' | 'blank' | 'lit'; term: Term; w: number; h: number };
export type SisiViz = { id: string; dari: string; ke: string; label: string; triple: Triple; urut: number; kembar: number };

const idSimpul = (t: Triple, posisi: 's' | 'o') => {
  const x = t[posisi];
  // literal digambar terpisah per triple (gaya diagram RDF yang lazim)
  return x.t === 'lit' ? 'L:' + kunciTriple(t) : kunciTerm(x);
};

export function bangunViz(triples: Triple[], prefiks: Record<string, string>) {
  const simpul = new Map<string, SimpulViz>();
  const sisi: SisiViz[] = [];
  const tambah = (id: string, term: Term) => {
    if (simpul.has(id)) return;
    let label = labelSimpul(term, prefiks);
    if (label.length > 30) label = label.slice(0, 28) + '…';
    const lebar = Math.max(term.t === 'blank' ? 46 : 54, label.length * 7.3 + 26);
    simpul.set(id, { id, label, jenis: term.t, term, w: term.t === 'blank' ? Math.max(46, label.length * 7) : lebar, h: term.t === 'blank' ? 46 : 32 });
  };
  for (const t of triples) {
    const a = idSimpul(t, 's'), b = idSimpul(t, 'o');
    tambah(a, t.s); tambah(b, t.o);
    sisi.push({ id: kunciTriple(t), dari: a, ke: b, label: tampilTerm(t.p, prefiks), triple: t, urut: 0, kembar: 1 });
  }
  // sisi ganda antara pasangan simpul yang sama → lengkung berbeda
  const kelompok = new Map<string, SisiViz[]>();
  for (const s of sisi) { const k = [s.dari, s.ke].sort().join('§'); (kelompok.get(k) ?? kelompok.set(k, []).get(k)!).push(s); }
  for (const daftar of kelompok.values()) daftar.forEach((s, i) => { s.urut = i; s.kembar = daftar.length; });
  return { simpul: [...simpul.values()], sisi };
}

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }

export function tataLetak(simpul: SimpulViz[], sisi: SisiViz[]): Record<string, { x: number; y: number }> {
  const n = simpul.length;
  const pos = simpul.map((s, i) => {
    const a = (i / Math.max(1, n)) * Math.PI * 2 + hash(s.id) * 0.6;
    const r = 140 + 40 * Math.sqrt(n) + hash(s.id + 'r') * 60;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.75 };
  });
  const indeks = new Map(simpul.map((s, i) => [s.id, i]));
  const ITER = n > 50 ? 260 : 420;
  for (let it = 0; it < ITER; it++) {
    const suhu = 40 * (1 - it / ITER) + 1.5;
    const d = pos.map(() => ({ x: 0, y: 0 }));
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      let dx = pos[i].x - pos[j].x, dy = pos[i].y - pos[j].y;
      let jarak = Math.hypot(dx, dy);
      if (jarak < 0.01) { dx = hash(i + ':' + j) - 0.5; dy = 0.5 - hash(j + ':' + i); jarak = 0.5; }
      const ukuran = (simpul[i].w + simpul[j].w) / 2 + 40;
      const f = (ukuran * ukuran * 0.9) / (jarak * jarak) * 5;
      const fx = (dx / jarak) * f, fy = (dy / jarak) * f;
      d[i].x += fx; d[i].y += fy; d[j].x -= fx; d[j].y -= fy;
    }
    for (const s of sisi) {
      const a = indeks.get(s.dari)!, b = indeks.get(s.ke)!;
      if (a === b) continue;
      const dx = pos[b].x - pos[a].x, dy = pos[b].y - pos[a].y;
      const jarak = Math.max(1, Math.hypot(dx, dy));
      const ideal = 60 + (simpul[a].w + simpul[b].w) / 3 + s.label.length * 2.5;
      const f = (jarak - ideal) * 0.06;
      const fx = (dx / jarak) * f, fy = (dy / jarak) * f;
      d[a].x += fx; d[a].y += fy; d[b].x -= fx; d[b].y -= fy;
    }
    for (let i = 0; i < n; i++) {
      d[i].x -= pos[i].x * 0.012; d[i].y -= pos[i].y * 0.02;
      const m = Math.hypot(d[i].x, d[i].y);
      if (m > suhu) { d[i].x = (d[i].x / m) * suhu; d[i].y = (d[i].y / m) * suhu; }
      pos[i].x += d[i].x; pos[i].y += d[i].y;
    }
  }
  return Object.fromEntries(simpul.map((s, i) => [s.id, pos[i]]));
}

