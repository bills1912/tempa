/** Pewarnaan sintaks ringan (Python & Rust) untuk blok kode materi dan panggung visual. */
import type { ReactNode } from 'react';

const KATA = 'False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield';
const POLA_PY = new RegExp(String.raw`("""[\s\S]*?"""|'''[\s\S]*?'''|[rbfRBF]{0,2}"(?:[^"\\\n]|\\.)*"|[rbfRBF]{0,2}'(?:[^'\\\n]|\\.)*')|(#[^\n]*)|(@[\w.]+)|\b(${KATA})\b|\b(print|len|range|sum|min|max|abs|round|sorted|zip|enumerate|isinstance|float|int|str|list|dict|set|tuple|self)\b|\b(\d+(?:\.\d+)?(?:e-?\d+)?)\b|(\b[A-Za-z_]\w*(?=\())`, 'g');

const KATA_RS = 'as|async|await|break|const|continue|crate|dyn|else|enum|extern|false|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|true|type|unsafe|use|where|while';
const POLA_RS = new RegExp(String.raw`("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)')|(\/\/[^\n]*)|(#!?\[[^\]]*\])|\b(${KATA_RS})\b|('[a-z_]\w*\b)|\b(\w+!)|\b(\d[\d_]*(?:\.\d+)?(?:[eE]-?\d+)?(?:[iuf](?:8|16|32|64|128|size))?)\b|\b([A-Z]\w*)\b|(\b[a-z_]\w*(?=\())`, 'g');

export function warnaiRs(baris: string): ReactNode[] {
  const out: ReactNode[] = [];
  let akhir = 0, k = 0;
  for (const m of baris.matchAll(POLA_RS)) {
    if (m.index! > akhir) out.push(baris.slice(akhir, m.index));
    const [teks, str, kom, atr, kata, umur, makro, angka, tipe, fungsi] = m;
    const kelas = str ? 'text-[#a7d98a]' : kom ? 'italic text-[#7b8394]' : atr ? 'text-[#e7c6ff]' : kata ? 'font-semibold text-[var(--a-300)]'
      : umur ? 'text-[#f9a8d4]' : makro ? 'text-[#7cc7ff]' : angka ? 'text-[#f7c873]' : tipe ? 'text-[#ffd08a]' : fungsi ? 'text-[#93e1d8]' : '';
    out.push(<span key={k++} className={kelas}>{teks}</span>);
    akhir = m.index! + teks.length;
  }
  if (akhir < baris.length) out.push(baris.slice(akhir));
  return out;
}

export function warnaiPy(baris: string): ReactNode[] {
  const out: ReactNode[] = [];
  let akhir = 0, k = 0;
  for (const m of baris.matchAll(POLA_PY)) {
    if (m.index! > akhir) out.push(baris.slice(akhir, m.index));
    const [teks, str, kom, dek, kata, bawaan, angka, fungsi] = m;
    const kelas = str ? 'text-[#a7d98a]' : kom ? 'italic text-[#7b8394]' : dek ? 'text-[#e7c6ff]' : kata ? 'font-semibold text-[var(--a-300)]'
      : bawaan ? 'text-[#7cc7ff]' : angka ? 'text-[#f7c873]' : fungsi ? 'text-[#ffd08a]' : '';
    out.push(<span key={k++} className={kelas}>{teks}</span>);
    akhir = m.index! + teks.length;
  }
  if (akhir < baris.length) out.push(baris.slice(akhir));
  return out;
}

