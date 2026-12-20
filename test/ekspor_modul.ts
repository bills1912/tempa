import { MODUL, PELAJARAN_MODUL } from '../shared/modul/index.ts';
import { SEMUA_ATURAN as ATURAN, ATURAN_PER_KODE } from '../shared/modul/pep8.ts';
import { PENJELASAN } from '../shared/modul/penjelasan/index.ts';
import { readFileSync, writeFileSync } from 'node:fs';
const ids = new Set<string>();
for (const p of PELAJARAN_MODUL) {
  if (ids.has(p.id)) throw new Error('id ganda ' + p.id);
  ids.add(p.id);
  if (p.lang === 'python' && !p.modul?.materi && !PENJELASAN[p.id]) throw new Error(`${p.id}: belum ada penjelasan pemula`);
  if (!p.panduan?.length) throw new Error(`${p.id}: panduan latihan kosong`);
  for (const b of p.materi ?? []) if (b.t === 'pep8') {
    if (!b.aturan?.length) throw new Error(`${p.id}: blok pep8 tanpa rujukan aturan`);
    for (const a of b.aturan) if (!ATURAN[a]) throw new Error(`${p.id}: aturan tidak dikenal ${a}`);
  }
}
const worker = readFileSync('public/runner/py-worker.js', 'utf8');
const kodeLint = new Set([...worker.matchAll(/["']([A-Z]\d{3})["']/g)].map((m) => m[1]));
const tanpa = [...kodeLint].filter((k) => !ATURAN_PER_KODE[k]);
if (tanpa.length) throw new Error('kode lint tanpa rujukan: ' + tanpa.join(', '));
const keluar = [];
const diajarkan = new Set<string>();
for (const m of MODUL.filter((x) => x.bahasa === 'python')) {
  const perMateri = new Map((m.materiList ?? []).map((x) => [x.id, x]));
  for (const mt of m.materiList ?? []) if (mt.task.length !== 5) throw new Error(`${mt.id}: materi punya ${mt.task.length} task (harus 5)`);
  for (const p of m.pelajaran) {
    const mt = p.modul?.materi ? perMateri.get(p.modul.materi.id) : undefined;
    if (mt && p.modul?.materi?.task === 1) for (const k of mt.ajarkan) diajarkan.add(k);
    const auto = mt?.ajarkan.includes('*');
    keluar.push(mt ? { ...p, _diajarkan: [...diajarkan], ...(auto ? { _materiTeks: JSON.stringify(p.materi ?? []).toLowerCase() } : {}) } : p);
  }
  if (m.materiList) {
    const soal = m.ujian ?? [];
    if (soal.length < 10) throw new Error(`${m.id}: ujian kurang dari 10 soal`);
    let panjang = 0;
    for (const s of soal) {
      const pj = s.opsi.map((o) => o.length);
      if (pj[s.jawab] === Math.max(...pj) && pj.filter((x) => x === pj[s.jawab]).length === 1) panjang++;
    }
    if (panjang / soal.length > 0.4) throw new Error(`${m.id}: jawaban benar terlalu sering opsi terpanjang (${panjang}/${soal.length})`);
  }
}
writeFileSync(process.argv[2] ?? '/tmp/modul.json', JSON.stringify(keluar));
console.log(PELAJARAN_MODUL.length, 'pelajaran,', kodeLint.size, 'kode lint terpetakan');
