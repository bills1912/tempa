/** Merapikan ref dan starter modul Rust format baru (rust-l*.ts) dengan rustfmt, langsung di berkas sumber. */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { MODUL } from '../shared/modul/index.ts';

const berkas = fs.readdirSync('shared/modul').filter((f) => /^rust-l\d/.test(f)).map((f) => 'shared/modul/' + f);
const isi = new Map(berkas.map((f) => [f, fs.readFileSync(f, 'utf8')]));
let ubah = 0;
const rapikan = (kode: string) => {
  const r = spawnSync('rustfmt', ['--edition', '2021', '--emit', 'stdout', '-q'], { input: kode, encoding: 'utf8' });
  return r.status === 0 ? r.stdout : null;
};
for (const m of MODUL.filter((x) => x.bahasa === 'rust')) for (const p of m.pelajaran) {
  for (const kode of [p.ref]) {
    const rapi = rapikan(kode);
    if (!rapi || rapi === kode) continue;
    const lama = kode.trimEnd(), baru = rapi.trimEnd();
    for (const [f, s] of isi) if (s.includes('`' + lama + '`')) { isi.set(f, s.replace('`' + lama + '`', '`' + baru + '`')); ubah++; console.log('rapi', p.id); }
  }
}
for (const [f, s] of isi) fs.writeFileSync(f, s);
console.log('diubah', ubah);
