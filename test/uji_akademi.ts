/** Uji konten Akademi: semua Turtle sah, solusi lulus, kode awal TIDAK lulus, walkthrough jalan. */
import { KURSUS, PELAJARAN } from '../shared/akademi/index.ts';
import { cekSparql, cekTurtle } from '../shared/akademi/cek.ts';
import { parseTurtle } from '../shared/rdf/turtle.ts';
import { jalankanSparql, inferensiRDFS } from '../shared/rdf/sparql.ts';
import { tampilTerm } from '../shared/rdf/model.ts';
import { KOMPONEN_VISUAL } from '../shared/akademi/tipe.ts';
let gagal = 0, jumlah = 0;
const salah = (id: string, m: string) => { gagal++; console.log('✗', id, m); };
const ids = new Set<string>();
for (const k of KURSUS) for (const b of k.bab) for (const p of b.pelajaran) {
  if (ids.has(p.id)) salah(p.id, 'id ganda'); ids.add(p.id);
  p.langkah.forEach((l, i) => {
    jumlah++;
    const id = `${p.id}#${i + 1} ${l.jenis}`;
    try {
      if (l.jenis === 'cerita' && l.panggung && l.panggung.jenis !== 'tabel') parseTurtle(l.panggung.ttl);
      if (l.jenis === 'materi' && l.ttl) parseTurtle(l.ttl);
      if (l.jenis === 'materi' && l.kode?.bahasa === 'turtle' && /@prefix/.test(l.kode.teks)) parseTurtle(l.kode.teks);
      if (l.jenis === 'walkthrough' && l.bahasa === 'turtle') { const g = parseTurtle(l.kode).graf; const n = l.kode.split('\n').length; for (const s of l.langkah) for (const b of s.baris) if (b > n) salah(id, 'baris di luar kode ' + b); if (!g.ukuran) salah(id, 'graf kosong'); }
      if (l.jenis === 'walkthrough' && l.bahasa === 'sparql') { let g = parseTurtle(l.data).graf; if (l.inferensi) g = inferensiRDFS(g); const h = jalankanSparql(l.kode, g); if (h.jenis === 'select') { if (!h.baris.length) salah(id, 'hasil kosong'); console.log('  ', id, '→', h.baris.map(r => h.vars.map(v => tampilTerm(r[v], h.prefiks)).join(' ')).join(' | ')); } }
      if (l.jenis === 'jelajah') { const g = parseTurtle(l.ttl).graf; const lab = (x: any) => tampilTerm(x, g.prefiks); const lihat = new Set([l.mulai]); let antre = [l.mulai]; while (antre.length) { const n2: string[] = []; for (const x of antre) for (const t of g.triples) if (lab(t.s) === x && t.o.t !== 'lit' && !lihat.has(lab(t.o))) { lihat.add(lab(t.o)); n2.push(lab(t.o)); } antre = n2; } if (!lihat.has(l.tujuan)) salah(id, 'tujuan tak terjangkau'); }
      if (l.jenis === 'kuis' && (l.jawaban < 0 || l.jawaban >= l.opsi.length)) salah(id, 'jawaban di luar opsi');
      if (l.jenis === 'rakit') { if (!l.subjek.includes(l.jawaban[0]) || !l.predikat.includes(l.jawaban[1]) || !l.objek.includes(l.jawaban[2])) salah(id, 'jawaban tidak ada di pilihan'); parseTurtle(`@prefix ex: <http://lontar.desa/> .\n${l.jawaban.join(' ')} .`); }
      if (l.jenis === 'celah') { const n = (l.kode.match(/⟦\d+⟧/g) ?? []).length; if (n !== l.jawaban.length) salah(id, 'jumlah celah ≠ jawaban'); for (const j of l.jawaban) if (!l.pilihan.includes(j)) salah(id, 'jawaban tidak di pilihan: ' + j); const kode = l.kode.replace(/⟦(\d+)⟧/g, (_, k) => l.jawaban[+k]); if (l.bahasa !== 'python' && !/SELECT|WHERE/.test(kode)) parseTurtle(kode); }
      if (l.jenis === 'visual' && !(KOMPONEN_VISUAL as readonly string[]).includes(l.komponen)) salah(id, 'komponen visual tidak dikenal: ' + l.komponen);
      if (l.jenis === 'bedah') { const n = l.kode.split('\n').length; for (const s2 of l.langkah) for (const b of s2.baris) if (b < 1 || b > n) salah(id, 'baris di luar kode ' + b); if (l.langkah.length < 3) salah(id, 'bedah terlalu pendek'); }
      if (l.jenis === 'latihan' && l.mode === 'turtle') {
        const s = cekTurtle(l, l.solusi); if (s.galat || !s.hasil.every(c => c.ok)) salah(id, 'SOLUSI gagal: ' + (s.galat?.message ?? s.hasil.filter(c => !c.ok).map(c => c.pesan).join('; ')));
        const a = cekTurtle(l, l.awal); if (!a.galat && a.hasil.every(c => c.ok)) salah(id, 'kode AWAL sudah lulus');
      }
      if (l.jenis === 'latihan' && l.mode === 'sparql') {
        const s = cekSparql(l, l.solusi); if (!s.ok) salah(id, 'SOLUSI gagal: ' + (s.galat?.message ?? s.cek.filter(c => !c.ok).map(c => c.pesan).join('; ')));
        const a = cekSparql(l, l.awal); if (a.ok) salah(id, 'kode AWAL sudah lulus');
        const h = s.solusi!; console.log('  ', id, '→', h.jenis === 'select' ? h.baris.map(r => h.vars.map(v => tampilTerm(r[v], h.prefiks)).join(' ')).join(' | ') : h.jenis === 'ask' ? h.nilai : h.jenis === 'update' ? `+${h.ditambah.length} -${h.dihapus.length}` : '');
      }
    } catch (e: any) { salah(id, 'GALAT: ' + e.message + (e.baris ? ` (baris ${e.baris})` : '')); }
  });
}
for (const k of KURSUS) for (const b of k.bab) for (const p of b.pelajaran) if (p.uji) {
  if (p.langkah.filter((l) => ['kuis', 'rakit', 'celah', 'latihan', 'jelajah'].includes(l.jenis)).length < 10) salah(p.id, 'uji bab < 10 soal');
  if (k.id !== 'rfdetr-sawit') continue;
  const soal = p.langkah.filter((l) => l.jenis === 'kuis');
  const terpanjang = soal.filter((l) => l.jenis === 'kuis' && l.opsi[l.jawaban].length === Math.max(...l.opsi.map((o) => o.length))).length;
  if (terpanjang > soal.length * 0.5) salah(p.id, `jawaban benar terlalu sering opsi terpanjang (${terpanjang}/${soal.length})`);
}
console.log(`\n${PELAJARAN.size} pelajaran, ${jumlah} langkah, ${gagal} masalah`);
process.exit(gagal ? 1 : 0);
