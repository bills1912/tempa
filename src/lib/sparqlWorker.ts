/**
 * Worker SPARQL (modul Vite): menjalankan mesin RDF milik Tempa (parser Turtle + subset SPARQL/GeoSPARQL)
 * terpisah dari halaman utama agar kueri berat (property path, join besar) bisa dihentikan lewat timeout.
 * Tidak ada eksekusi kode: kueri hanya di-parse dan dievaluasi oleh mesin di shared/rdf.
 */
import { cekSparql } from '../../shared/akademi/cek.ts';
import { tampilTerm } from '../../shared/rdf/model.ts';

type Pesan = { id: number; type: 'run'; code: string; setup: string; ref: string; checks: { name: string; re: string }[]; inferensi?: boolean };

self.onmessage = (ev: MessageEvent<Pesan>) => {
  const m = ev.data;
  if (!m || m.type !== 'run') return;
  const mulai = performance.now();
  let result: Record<string, unknown>;
  try {
    const urut = /\bORDER\s+BY\b/i.test(m.ref);
    const h = cekSparql({ jenis: 'latihan', mode: 'sparql', judul: '', instruksi: '', data: m.setup, awal: '', solusi: m.ref, urut, inferensi: m.inferensi, petunjuk: [], wajib: m.checks.map((c) => ({ re: c.re, pesan: c.name })) }, m.code);
    const tests = h.cek.map((c) => ({ name: c.pesan, ok: c.ok, msg: c.ok ? '' : c.pesan.startsWith('Kueri bisa') && h.galat ? `baris ${h.galat.baris}: ${h.galat.message}` : '' }));
    const p = h.pengguna;
    let table: { columns: string[]; values: unknown[][] } | undefined;
    let stdout = '';
    if (p?.jenis === 'select') table = { columns: p.vars, values: p.baris.slice(0, 500).map((b) => p.vars.map((v) => (b[v] ? tampilTerm(b[v], p.prefiks) : null))) };
    else if (p?.jenis === 'ask') stdout = `ASK → ${p.nilai}`;
    else if (p?.jenis === 'construct') table = { columns: ['subjek', 'predikat', 'objek'], values: p.triples.slice(0, 500).map((t) => [tampilTerm(t.s, p.prefiks), tampilTerm(t.p, p.prefiks), tampilTerm(t.o, p.prefiks)]) };
    else if (p?.jenis === 'update') stdout = `Pembaruan: +${p.ditambah.length} triple, −${p.dihapus.length} triple → graf kini ${p.graf.ukuran} triple`;
    result = { tests, table, stdout, error: h.galat ? `Baris ${h.galat.baris}, kolom ${h.galat.kolom}: ${h.galat.message}` : null, ms: Math.round(performance.now() - mulai) };
  } catch (e) {
    result = { tests: [], error: 'Mesin SPARQL gagal: ' + (e instanceof Error ? e.message : String(e)) };
  }
  (self as unknown as Worker).postMessage({ type: 'result', id: m.id, result });
};
