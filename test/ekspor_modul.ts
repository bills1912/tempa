import { PELAJARAN_MODUL } from '../shared/modul/index.ts';
import { SEMUA_ATURAN as ATURAN, ATURAN_PER_KODE } from '../shared/modul/pep8.ts';
import { PENJELASAN } from '../shared/modul/penjelasan/index.ts';
import { readFileSync, writeFileSync } from 'node:fs';
const ids = new Set<string>();
for (const p of PELAJARAN_MODUL) {
  if (ids.has(p.id)) throw new Error('id ganda ' + p.id);
  ids.add(p.id);
  if (p.lang === 'python' && !PENJELASAN[p.id]) throw new Error(`${p.id}: belum ada penjelasan pemula`);
  if (!p.panduan?.length) throw new Error(`${p.id}: panduan latihan kosong`);
  for (const b of p.materi ?? []) if (b.t === 'pep8') {
    if (!b.aturan?.length) throw new Error(`${p.id}: blok pep8 tanpa rujukan aturan`);
    for (const a of b.aturan) if (!ATURAN[a]) throw new Error(`${p.id}: aturan tidak dikenal ${a}`);
  }
}
const worker = readFileSync('public/runner/py-worker.js', 'utf8');
const kodeLint = new Set([...worker.matchAll(/["']([A-Z]\d{3})["']/g)].map((m) => m[1]));
const yatim = Object.keys(PENJELASAN).filter((k) => !ids.has(k));
if (yatim.length) throw new Error('penjelasan tanpa pelajaran: ' + yatim.join(', '));
const tanpa = [...kodeLint].filter((k) => !ATURAN_PER_KODE[k]);
if (tanpa.length) throw new Error('kode lint tanpa rujukan: ' + tanpa.join(', '));
writeFileSync(process.argv[2] ?? '/tmp/modul.json', JSON.stringify(PELAJARAN_MODUL.filter((p) => p.lang === 'python')));
console.log(PELAJARAN_MODUL.length, 'pelajaran,', kodeLint.size, 'kode lint terpetakan');
