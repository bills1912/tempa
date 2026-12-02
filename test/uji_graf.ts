/** Uji tantangan SPARQL (kurikulum bertier & Mode Cerita): ref lulus, starter tidak; tahap adegan cocok. */
import { TANTANGAN, KISAH } from '../shared/kurikulum/index.ts';
import { cekSparql } from '../shared/akademi/cek.ts';
import { tampilTerm } from '../shared/rdf/model.ts';
import { ADEGAN_MISI, tanpaKomentar } from '../src/adegan/misi.ts';

let masalah = 0;
const tampil = process.argv.includes('--tampil');
for (const c of [...TANTANGAN, ...KISAH].filter((x) => x.lang === 'sparql')) {
  const lat = (kode: string) => cekSparql({ jenis: 'latihan', mode: 'sparql', judul: '', instruksi: '', data: c.setup ?? '', awal: '', solusi: c.ref, urut: /\bORDER\s+BY\b/i.test(c.ref), inferensi: c.inferensi, petunjuk: [], wajib: (c.sqlChecks ?? []).map((w) => ({ re: w.re, pesan: w.name })) }, kode);
  const r = lat(c.ref), s = lat(c.starter);
  const salah: string[] = [];
  if (!r.ok) salah.push('ref gagal: ' + r.cek.filter((x) => !x.ok).map((x) => x.pesan).join('; ') + (r.galat ? ' — ' + r.galat.message : ''));
  if (s.ok) salah.push('starter sudah lulus');
  const p = r.pengguna;
  if (p?.jenis === 'select' && p.baris.length === 0) salah.push('ref menghasilkan 0 baris');
  if (c.mode === 'cerita') {
    const k = ADEGAN_MISI[c.id];
    if (!k) salah.push('tidak ada di ADEGAN_MISI');
    else {
      const refB = tanpaKomentar(c.ref, c.lang), stB = tanpaKomentar(c.starter, c.lang);
      for (const [label, re] of k.tahap) { if (!re.test(refB)) salah.push(`tahap "${label}" tidak terpenuhi ref`); }
      if (k.tahap.every(([, re]) => re.test(stB))) salah.push('semua tahap sudah terpenuhi starter');
    }
  }
  console.log(`${salah.length ? '✗' : '✓'} ${c.id}${salah.length ? '\n   ' + salah.join('\n   ') : ''}`);
  if (tampil && p) {
    if (p.jenis === 'select') console.log('   ' + p.vars.join(' | ') + '\n' + p.baris.map((b) => '   ' + p.vars.map((v) => b[v] ? tampilTerm(b[v], p.prefiks) : '-').join(' | ')).join('\n'));
    if (p.jenis === 'construct') console.log(p.triples.map((t) => '   ' + [t.s, t.p, t.o].map((x) => tampilTerm(x, p.prefiks)).join(' ')).join('\n'));
    if (p.jenis === 'update') console.log(`   +${p.ditambah.length} −${p.dihapus.length}`);
  }
  masalah += salah.length;
}
console.log(masalah ? `${masalah} masalah` : 'semua tantangan SPARQL lolos');
process.exit(masalah ? 1 : 0);
