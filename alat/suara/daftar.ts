import { UCAPAN, suaraCek } from '../../src/modulvisual/python/ucapan.ts';
import { NASKAH, ucapan } from '../../src/modulvisual/skema/naskah.ts';
const lama = Object.entries(UCAPAN).flatMap(([k, l]) => l.map((u, i) => ({ kunci: k, i, cek: suaraCek(k, i), u })));
const skema = Object.entries(NASKAH).flatMap(([m, g]) => g.flatMap((l, a) => l.map(([id, en], i) => ({ kunci: `skema-${m}-${a}`, i, cek: false, u: [ucapan(id), ucapan(en)] }))));
console.log(JSON.stringify([...lama, ...skema].flatMap(({ u, ...x }) => (['id', 'en'] as const).map((bahasa, n) => ({ ...x, bahasa, teks: u[n]! })))));
