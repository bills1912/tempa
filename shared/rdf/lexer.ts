/** Pemecah token bersama untuk Turtle dan SPARQL (subset yang cukup untuk belajar). */
import { GalatRDF } from './model.ts';

export type JenisToken =
  | 'iri' | 'pname' | 'blank' | 'var' | 'string' | 'number' | 'langtag' | 'kata'
  | 'punc' | 'op' | 'eof';
export type Token = { j: JenisToken; v: string; baris: number; kolom: number; mentah?: string; dt?: string };

const PN = /[A-Za-z_À-ɏ][A-Za-z0-9_\-À-ɏ]*/y;

export function tokenisasi(teks: string, modeSparql: boolean): Token[] {
  const hasil: Token[] = [];
  let i = 0, baris = 1, awalBaris = 0;
  const galat = (pesan: string) => new GalatRDF(pesan, baris, i - awalBaris + 1);
  const dorong = (j: JenisToken, v: string, mulai: number, extra: Partial<Token> = {}) =>
    hasil.push({ j, v, baris, kolom: mulai - awalBaris + 1, ...extra });

  while (i < teks.length) {
    const c = teks[i];
    if (c === '\n') { baris++; i++; awalBaris = i; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '#') { while (i < teks.length && teks[i] !== '\n') i++; continue; }
    const mulai = i;

    // IRI <...>  (di SPARQL, '<' juga operator pembanding)
    if (c === '<') {
      const tutup = teks.indexOf('>', i + 1);
      const isi = tutup > 0 ? teks.slice(i + 1, tutup) : '';
      if (tutup > 0 && !/[\s"{}|^`\\]/.test(isi) && (!modeSparql || /^[^\s]*$/.test(isi)) && !(modeSparql && (isi === '' || isi.startsWith('=') || /^\s/.test(isi)))) {
        dorong('iri', isi, mulai); i = tutup + 1; continue;
      }
      if (!modeSparql) throw galat('IRI harus ditutup dengan ">" — contoh: <http://contoh.org/Budi>');
    }

    // String
    if (c === '"' || c === "'") {
      const tiga = teks.startsWith(c.repeat(3), i);
      const pembatas = tiga ? c.repeat(3) : c;
      i += pembatas.length;
      let isi = '';
      for (;;) {
        if (i >= teks.length) throw new GalatRDF(`Teks (string) belum ditutup dengan ${pembatas}`, baris, mulai - awalBaris + 1);
        if (teks.startsWith(pembatas, i)) { i += pembatas.length; break; }
        const k = teks[i];
        if (k === '\n') { if (!tiga) throw galat('Teks (string) belum ditutup sebelum ganti baris. Tutup dengan tanda petik.'); baris++; awalBaris = i + 1; }
        if (k === '\\') {
          const e = teks[i + 1];
          const peta: Record<string, string> = { n: '\n', t: '\t', r: '\r', '"': '"', "'": "'", '\\': '\\', b: '\b', f: '\f' };
          if (e in peta) { isi += peta[e]; i += 2; continue; }
          if (e === 'u' || e === 'U') {
            const n = e === 'u' ? 4 : 8;
            const kode = teks.slice(i + 2, i + 2 + n);
            if (!/^[0-9a-fA-F]+$/.test(kode) || kode.length !== n) throw galat('Escape \\u tidak sah');
            isi += String.fromCodePoint(parseInt(kode, 16)); i += 2 + n; continue;
          }
          throw galat(`Escape "\\${e}" tidak dikenal`);
        }
        isi += k; i++;
      }
      dorong('string', isi, mulai); continue;
    }

    // Tag bahasa  @id  / kata kunci @prefix @base
    if (c === '@') {
      const m = /@([A-Za-z]+(?:-[A-Za-z0-9]+)*)/y; m.lastIndex = i;
      const r = m.exec(teks);
      if (!r) throw galat('Setelah "@" harus ada tag bahasa (mis. @id) atau @prefix');
      i += r[0].length;
      if (r[1] === 'prefix' || r[1] === 'base') dorong('kata', '@' + r[1], mulai);
      else dorong('langtag', r[1], mulai);
      continue;
    }

    // Variabel SPARQL
    if ((c === '?' || c === '$') && modeSparql) {
      PN.lastIndex = i + 1;
      const r = PN.exec(teks);
      if (r && r.index === i + 1) { dorong('var', r[0], mulai); i += 1 + r[0].length; continue; }
      if (c === '?') { dorong('op', '?', mulai); i++; continue; }
      throw galat('Nama variabel tidak sah setelah "$"');
    }

    // Blank node _:id
    if (c === '_' && teks[i + 1] === ':') {
      const m = /_:([A-Za-z0-9_\-]+)/y; m.lastIndex = i;
      const r = m.exec(teks);
      if (!r) throw galat('Nama blank node tidak sah — contoh: _:b1');
      dorong('blank', r[1], mulai); i += r[0].length; continue;
    }

    // Angka
    if (/[0-9]/.test(c) || ((c === '+' || c === '-' || c === '.') && /[0-9]/.test(teks[i + 1] ?? '') && !(modeSparql && c !== '.' && bolehOperator(hasil)))) {
      const m = /[+-]?(?:[0-9]+\.[0-9]+(?:[eE][+-]?[0-9]+)?|\.[0-9]+(?:[eE][+-]?[0-9]+)?|[0-9]+(?:[eE][+-]?[0-9]+)?)/y; m.lastIndex = i;
      const r = m.exec(teks)!;
      const v = r[0];
      const dt = /[eE]/.test(v) ? 'double' : v.includes('.') ? 'decimal' : 'integer';
      dorong('number', v, mulai, { dt }); i += v.length; continue;
    }

    // Prefixed name / kata kunci
    if (/[A-Za-z_À-ɏ:]/.test(c)) {
      const m = /([A-Za-z_À-ɏ][A-Za-z0-9_\-.À-ɏ]*)?:((?:[A-Za-z0-9_À-ɏ]|%[0-9A-Fa-f]{2})(?:[A-Za-z0-9_\-.À-ɏ]|%[0-9A-Fa-f]{2})*)?/y;
      m.lastIndex = i;
      const r = m.exec(teks);
      if (r && r[0].includes(':')) {
        let s = r[0];
        while (s.endsWith('.')) s = s.slice(0, -1); // titik akhir kalimat bukan bagian nama
        dorong('pname', s, mulai); i += s.length; continue;
      }
      const k = /[A-Za-z_][A-Za-z0-9_]*/y; k.lastIndex = i;
      const rk = k.exec(teks);
      if (rk) { dorong('kata', rk[0], mulai); i += rk[0].length; continue; }
    }

    // Tanda baca & operator
    const dua = teks.slice(i, i + 2);
    if (['^^', '&&', '||', '!=', '<=', '>='].includes(dua)) { dorong(dua === '^^' ? 'punc' : 'op', dua, mulai); i += 2; continue; }
    if ('{}()[];,.'.includes(c)) { dorong('punc', c, mulai); i++; continue; }
    if ('=<>!+-*/|^'.includes(c)) { dorong('op', c, mulai); i++; continue; }
    throw galat(`Karakter "${c}" tidak dikenali di sini`);
  }
  hasil.push({ j: 'eof', v: '', baris, kolom: i - awalBaris + 1 });
  return hasil;
}

/** Di SPARQL, "-1" setelah operand adalah pengurangan, bukan angka negatif. */
function bolehOperator(h: Token[]) {
  const t = h[h.length - 1];
  return !!t && (t.j === 'var' || t.j === 'number' || t.j === 'string' || (t.j === 'punc' && t.v === ')'));
}
