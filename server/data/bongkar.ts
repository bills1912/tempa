/** Soal dan kunci Bongkar Kode AI. Isinya dibuat test/bongkar.py; kunci hanya dikirim setelah pengguna menjawab. */
import fs from 'node:fs';
import path from 'node:path';
import type { KunciBongkar, SoalBongkar } from '../../shared/bongkar.ts';

const SEMUA = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'bongkar.json'), 'utf8')) as (SoalBongkar & KunciBongkar & { pro?: boolean })[];
const tanpaKunci = ({ id, lang, judul, minta, data, kode, keluaran }: SoalBongkar): SoalBongkar => ({ id, lang, judul, minta, data, kode, keluaran });
export const SOAL_BONGKAR = SEMUA.filter((s) => !s.pro).map(tanpaKunci);
export const SOAL_BONGKAR_PRO = SEMUA.filter((s) => s.pro).map(tanpaKunci);
export const bongkarBenar = (id: string, baris: unknown) => { const k = KUNCI_BONGKAR[id]!.baris; return k.length ? k.includes(baris as number) : baris === 0; };
export const KUNCI_BONGKAR: Record<string, KunciBongkar> = Object.fromEntries(SEMUA.map(({ id, baris, betul, seharusnya, sebab, cek }) => [id, { baris, betul, seharusnya, sebab, cek }]));
