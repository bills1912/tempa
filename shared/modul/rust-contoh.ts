/** Contoh kode Rust di materi bisa dijalankan: potongan dibungkus menjadi program utuh (item di luar, pernyataan di dalam fn main). */
export function tanpaKomentar(kode: string): string {
  return kode
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, '')
    .replace(/"(?:\\.|[^"\\])*"/g, '""');
}

const AWAL_ITEM = /^(?:pub(?:\([^)]*\))?\s+)?(?:fn|struct|enum|impl|trait|use|const|static|mod|type|macro_rules!|thread_local!|#!?\[|extern|unsafe\s+impl)\b|^#!?\[/;

/** Ubah potongan contoh materi menjadi program utuh: item (fn, struct, use, ...) tetap di luar,
 *  pernyataan dibungkus ke dalam fn main. Bila sudah ada fn main, dibiarkan apa adanya. */
export function bungkusContoh(potongan: string): string {
  const teks = String(potongan || '').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  if (/\bfn\s+main\s*\(/.test(tanpaKomentar(teks))) return teks + '\n';
  const item: string[] = [];
  const isi: string[] = [];
  let dalamItem = false;
  let kedalaman = 0;
  let terakhir = isi;
  for (const baris of teks.split('\n')) {
    const bersih = tanpaKomentar(baris);
    if (!dalamItem && kedalaman === 0 && AWAL_ITEM.test(baris)) dalamItem = true;
    if (dalamItem) {
      item.push(baris);
      for (const ch of bersih) { if (ch === '{') kedalaman++; else if (ch === '}') kedalaman--; }
      const t = bersih.trim();
      if (kedalaman <= 0 && (t.endsWith('}') || t.endsWith(';') || /^#!?\[.*\]$/.test(t))) {
        kedalaman = 0;
        if (!/^#!?\[.*\]$/.test(t)) dalamItem = false;
      }
    } else if (!baris.trim() && terakhir === item) {
      item.push(baris);
    } else {
      isi.push(baris);
      terakhir = isi;
      continue;
    }
    terakhir = item;
  }
  while (isi.length && !isi[0].trim()) isi.shift();
  while (isi.length && !isi[isi.length - 1].trim()) isi.pop();
  while (item.length && !item[item.length - 1].trim()) item.pop();
  const badan = isi.length ? isi.map((b) => (b ? '    ' + b : b)).join('\n') + '\n' : '';
  return (item.length ? item.join('\n') + '\n\n' : '') + 'fn main() {\n' + badan + '}\n';
}

/** Blok kode materi yang tidak dimaksudkan untuk dijalankan (potongan perintah terminal, Cargo.toml, gambaran pustaka luar). */
/** Program yang dijalankan untuk sebuah blok contoh. */
export function programContoh(b: { kode: string; mentah?: boolean }): string {
  return b.mentah ? b.kode.replace(/\n*$/, '\n') : bungkusContoh(b.kode);
}

export function bisaDicoba(b: { kode: string; judul?: string; catatan?: string; coba?: boolean }): boolean {
  if (b.coba === false) return false;
  if (/Tidak dijalankan di Tempa|\(gambaran\)/i.test((b.judul ?? '') + ' ' + (b.catatan ?? ''))) return false;
  if (/^(Terminal|Cargo\.toml)/i.test(b.judul ?? '')) return false;
  return true;
}
