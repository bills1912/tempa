import { PELAJARAN_MODUL } from '../shared/modul/index.ts';
import { writeFileSync } from 'node:fs';
const ids = new Set<string>();
for (const p of PELAJARAN_MODUL) { if (ids.has(p.id)) throw new Error('id ganda ' + p.id); ids.add(p.id); }
writeFileSync(process.argv[2] ?? '/tmp/modul.json', JSON.stringify(PELAJARAN_MODUL.filter((p) => p.lang === 'python')));
console.log(PELAJARAN_MODUL.length, 'pelajaran');
