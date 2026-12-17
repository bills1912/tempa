/** Alat bantu penulis konten: menjalankan rustfmt pada ref/starter Rust dan menulis ulang teksnya di berkas sumber. */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { MODUL } from '../shared/modul/index.ts';

const berkas = fs.readdirSync('shared/modul').filter((f) => f.startsWith('rust-') && f.endsWith('.ts')).map((f) => 'shared/modul/' + f);
const isi = new Map(berkas.map((f) => [f, fs.readFileSync(f, 'utf8')]));
let diubah = 0;
for (const p of MODUL.filter((m) => m.bahasa === 'rust').flatMap((m) => m.pelajaran)) {
  for (const kunci of ['ref', 'starter'] as const) {
    const asli = p[kunci];
    const r = spawnSync('rustfmt', ['--edition', '2021', '--emit', 'stdout', '-q'], { input: asli, encoding: 'utf8' });
    if (r.status !== 0 || r.stdout === asli) continue;
    for (const [f, teks] of isi) {
      if (teks.includes(asli)) { isi.set(f, teks.replace(asli, r.stdout)); diubah++; console.log('rapi', p.id, kunci); break; }
    }
  }
}
for (const [f, teks] of isi) fs.writeFileSync(f, teks);
console.log('diubah', diubah);
