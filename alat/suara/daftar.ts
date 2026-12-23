import { UCAPAN, suaraCek } from '../../src/modulvisual/python/ucapan.ts';
console.log(JSON.stringify(Object.entries(UCAPAN).flatMap(([k, l]) => l.flatMap(([id, en], i) => (['id', 'en'] as const).map((b) => ({ kunci: k, i, bahasa: b, cek: suaraCek(k, i), teks: b === 'id' ? id : en }))))));
