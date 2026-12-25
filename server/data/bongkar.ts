/** Soal dan kunci Bongkar Kode AI. Isinya dibuat test/bongkar.py; kunci hanya dikirim setelah pengguna menjawab. */
import fs from 'node:fs';
import path from 'node:path';
import type { KunciBongkar, SoalBongkar } from '../../shared/bongkar.ts';

const SEMUA = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'bongkar.json'), 'utf8')) as (SoalBongkar & KunciBongkar)[];
export const SOAL_BONGKAR: SoalBongkar[] = SEMUA.map(({ id, lang, judul, minta, data, kode, keluaran }) => ({ id, lang, judul, minta, data, kode, keluaran }));
export const KUNCI_BONGKAR: Record<string, KunciBongkar> = Object.fromEntries(SEMUA.map(({ id, baris, betul, seharusnya, sebab, cek }) => [id, { baris, betul, seharusnya, sebab, cek }]));
