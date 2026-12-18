/**
 * Ekstraksi "konsep" (token) dari kode Rust, untuk memastikan setiap task hanya memakai
 * konsep yang sudah diajarkan di materi sebelumnya atau di materinya sendiri.
 */

const KATA_KUNCI = ['fn', 'let', 'mut', 'if', 'else', 'while', 'loop', 'for', 'in', 'match', 'return', 'const', 'static', 'struct', 'enum', 'impl', 'trait', 'use', 'as', 'break', 'continue', 'move', 'ref', 'where', 'dyn', 'pub', 'mod', 'type', 'unsafe', 'Self', 'self', 'true', 'false', 'crate', 'super'];

const OPERATOR: [string, RegExp][] = [
  ['%', /[^%]%[^%=]/],
  ['+=', /\+=/],
  ['-=', /-=/],
  ['*=', /\*=/],
  ['/=', /\/=/],
  ['%=', /%=/],
  ['&&', /&&/],
  ['||', /\|\|/],
  ['..=', /\.\.=/],
  ['..', /\.\.(?!=)/],
  ['&mut', /&mut\b/],
  ['&', /&(?!&|mut\b)[A-Za-z_(\['"]/],
  ['?', /[\w)\]]\?/],
  ['=>', /=>/],
  ['->', /->/],
  ['closure', /(?:^|[(,=\s])(?:move\s+)?\|[A-Za-z_&(][^|\n]*\|\s*[^|\s=]/],
  ['==', /==/],
  ['!=', /!=/],
  ['<=', /<=/],
  ['>=', />=/],
  ['!', /(?:^|[\s(=,&|])!(?!=)[\w(]/],
  ["'lifetime", /'[a-z_]\w*\b(?!')/],
  ['tuple.0', /[A-Za-z_)\]]\.\d+\b/],
  ['[i]', /\w\[[^\]]+\]/],
];

/** Buang komentar dan isi literal string/char agar tidak ikut dianalisis. */
export function bersihkan(kode: string): string {
  return kode
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, '')
    .replace(/r#*"[\s\S]*?"#*/g, '""')
    .replace(/"(?:\\.|[^"\\])*"/g, '""')
    .replace(/'(?:\\.|[^'\\])'/g, "' '");
}

export function konsep(kode: string): Set<string> {
  const k = bersihkan(kode);
  const hasil = new Set<string>();
  const didefinisikan = new Set<string>();
  for (const m of k.matchAll(/\b(?:struct|enum|trait|type)\s+([A-Z]\w*)/g)) didefinisikan.add(m[1]);
  for (const m of k.matchAll(/\b(?:fn|mod)\s+(\w+)/g)) didefinisikan.add(m[1]);
  for (const m of k.matchAll(/\b(?:const|static)\s+(?:mut\s+)?([A-Z_][A-Z0-9_]*)/g)) didefinisikan.add(m[1]);
  for (const m of k.matchAll(/\benum\s+\w+[^{]*\{([^}]*)\}/g)) for (const v of m[1].matchAll(/\b([A-Z]\w*)/g)) didefinisikan.add(v[1]);
  for (const kk of KATA_KUNCI) if (new RegExp(`\\b${kk}\\b`).test(k)) hasil.add(kk);
  for (const m of k.matchAll(/\b([a-z_]\w*)!(?!=)/g)) hasil.add(m[1] + '!');
  for (const m of k.matchAll(/\.([a-z_]\w*)\s*(?:::<[^>]*>)?\s*\(/g)) if (!didefinisikan.has(m[1])) hasil.add('.' + m[1]);
  for (const m of k.matchAll(/\b([A-Za-z_]\w*)::([A-Za-z_]\w*)/g)) {
    if (didefinisikan.has(m[1]) || m[1] === 'Self') continue;
    hasil.add(`${m[1]}::${m[2]}`);
  }
  for (const m of k.matchAll(/(?<!::)\b([A-Z]\w*)\b/g)) if (!didefinisikan.has(m[1]) && !/^[A-Z]$/.test(m[1])) hasil.add(m[1]);
  for (const m of k.matchAll(/\b(i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize|f32|f64|bool|char|str)\b/g)) hasil.add(m[1]);
  for (const [nama, re] of OPERATOR) if (re.test(k)) hasil.add(nama);
  hasil.delete('Self');
  if (/\bSelf\b/.test(k)) hasil.add('Self');
  return hasil;
}
