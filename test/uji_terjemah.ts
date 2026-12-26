/** Memeriksa terjemahan tangan: kode sebaris dan huruf tebal harus sama, dan modul yang dinyatakan selesai tidak boleh bolong. */
import fs from 'node:fs';
import { MODUL } from '../shared/modul/index.ts';
import { kumpulkan } from '../server/terjemah.ts';

const DIR = new URL('../server/terjemah/', import.meta.url);
let gagal = 0;
const salah = (p: string) => { gagal++; console.log('GAGAL', p); };
const kode = (s: string) => (s.match(/```[\s\S]*?```|`[^`\n]+`/g) ?? []).sort().join('\u0001');
for (const f of fs.readdirSync(DIR)) for (const [id, en] of Object.entries(JSON.parse(fs.readFileSync(new URL(f, DIR), 'utf8')) as Record<string, string>)) {
  if (kode(id) !== kode(en)) salah(`${f}: kode berubah — ${id.slice(0, 90)}`);
  if (id.split('**').length !== en.split('**').length) salah(`${f}: huruf tebal berubah — ${id.slice(0, 90)}`);
}
let selesai = 0;
for (const m of MODUL) {
  const { belum } = kumpulkan(m), sisa = belum;
  if (!fs.existsSync(new URL(`${m.id}.json`, DIR))) continue;
  selesai++;
  if (sisa.length) salah(`${m.id}: ${sisa.length} teks belum diterjemahkan, misalnya ${JSON.stringify(sisa.slice(0, 5))}`);
}
console.log(`${selesai} dari ${MODUL.length} modul selesai diterjemahkan. GAGAL ${gagal}`);
process.exit(gagal ? 1 : 0);
