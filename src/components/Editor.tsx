/** Editor kode (CodeMirror 6) bertema arang + bara, dengan Ctrl/⌘+Enter untuk menjalankan. */
import { useMemo } from 'react';
import CodeMirror, { EditorView, Prec, keymap } from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { sql } from '@codemirror/lang-sql';
import { StreamLanguage, HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { r } from '@codemirror/legacy-modes/mode/r';
import { turtle } from '@codemirror/legacy-modes/mode/turtle';
import { sparql } from '@codemirror/legacy-modes/mode/sparql';
import { rust } from '@codemirror/legacy-modes/mode/rust';
import { tags as t } from '@lezer/highlight';
import type { Bahasa } from '../../shared/kurikulum/index.ts';
import { tx } from '../lib/bahasa';

const tema = EditorView.theme({
  '&': { backgroundColor: 'var(--arang-900)', color: '#eef0f4', borderRadius: '20px' },
  '.cm-content': { caretColor: 'var(--a-400)', padding: '14px 0' },
  '.cm-gutters': { backgroundColor: 'var(--arang-900)', color: '#6b7280', border: 'none', paddingLeft: '8px' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in oklab, var(--a-400) 9%, transparent)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--a-300)' },
  '&.cm-focused .cm-cursor': { borderLeftColor: 'var(--a-400)', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: 'color-mix(in oklab, var(--a-400) 30%, transparent) !important' },
  '.cm-matchingBracket': { backgroundColor: 'color-mix(in oklab, var(--a-300) 25%, transparent)', outline: 'none' },
}, { dark: true });
const sorot = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.operatorKeyword], color: 'var(--a-300)', fontWeight: '600' },
  { tag: [t.string, t.special(t.string)], color: '#a7d98a' },
  { tag: [t.number, t.bool, t.null], color: '#f7c873' },
  { tag: [t.comment], color: '#7b8394', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#7cc7ff' },
  { tag: [t.definition(t.variableName), t.className], color: '#ffd08a' },
  { tag: [t.propertyName], color: '#e7c6ff' },
  { tag: [t.operator, t.punctuation], color: '#b7bdc8' },
]);
const BAHASA_CM = { python: () => python(), javascript: () => javascript(), sql: () => sql(), r: () => StreamLanguage.define(r), turtle: () => StreamLanguage.define(turtle), sparql: () => StreamLanguage.define(sparql), rust: () => StreamLanguage.define(rust) };
export type BahasaEditor = Bahasa | 'turtle' | 'sparql';

export function Editor({ nilai, ubah, bahasa, jalankan, tinggi }: { nilai: string; ubah: (v: string) => void; bahasa: BahasaEditor; jalankan: () => void; tinggi?: string }) {
  const ekstensi = useMemo(() => [
    BAHASA_CM[bahasa](), tema, syntaxHighlighting(sorot), EditorView.lineWrapping,
    Prec.highest(keymap.of([{ key: 'Mod-Enter', preventDefault: true, run: () => { jalankan(); return true; } }])),
  ], [bahasa, jalankan]);
  return (
    <div translate="no" className={`notranslate ${tinggi ?? 'h-[min(62vh,580px)] min-h-[340px]'} overflow-hidden rounded-[20px] shadow-melayang ring-1 ring-arang-800`}>
      <CodeMirror value={nilai} onChange={ubah} extensions={ekstensi} theme="none" height="100%" className="gulir-gelap h-full"
        basicSetup={{ tabSize: bahasa === 'python' || bahasa === 'rust' ? 4 : 2, foldGutter: false, highlightActiveLine: true, autocompletion: true, bracketMatching: true, closeBrackets: true }}
        aria-label={tx("Editor kode")} />
    </div>
  );
}
