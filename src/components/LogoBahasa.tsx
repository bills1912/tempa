/** Logo resmi bahasa pemrograman (ikon CC0 dari Simple Icons). */
import { siJavascript, siPython, siR, siRust, siSemanticweb, siSqlite } from 'simple-icons';
import type { Bahasa } from '../../shared/kurikulum/tipe.ts';
import { cx } from './ui';

const IKON: Record<Bahasa, { path: string; hex: string; teks: string }> = {
  python: { path: siPython.path, hex: '#3776AB', teks: '#FFD43B' },
  javascript: { path: siJavascript.path, hex: '#F7DF1E', teks: '#1f1f1f' },
  r: { path: siR.path, hex: '#276DC3', teks: '#ffffff' },
  sql: { path: siSqlite.path, hex: '#003B57', teks: '#9fd8ff' },
  sparql: { path: siSemanticweb.path, hex: '#005A9C', teks: '#ffffff' },
  rust: { path: siRust.path, hex: '#CE422B', teks: '#ffffff' },
};

export const warnaBahasa = (b: Bahasa) => IKON[b].hex;

export function LogoBahasa({ bahasa, className }: { bahasa: Bahasa; className?: string }) {
  const i = IKON[bahasa];
  return (
    <span className={cx('grid shrink-0 place-items-center rounded-xl shadow-lembut', className ?? 'size-9')} style={{ background: i.hex }}>
      <svg viewBox="0 0 24 24" aria-hidden className="size-[58%]" fill={i.teks}><path d={i.path} /></svg>
    </span>
  );
}
