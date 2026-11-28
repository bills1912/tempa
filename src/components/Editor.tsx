/** Editor kode (CodeMirror 6) bertema arang + bara, dengan Ctrl/⌘+Enter untuk menjalankan. */
import { useMemo } from 'react';
import CodeMirror, { EditorView, keymap } from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { sql } from '@codemirror/lang-sql';
import { StreamLanguage, HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { r } from '@codemirror/legacy-modes/mode/r';
import { tags as t } from '@lezer/highlight';
import type { Bahasa } from '../../shared/kurikulum/index.ts';

const tema = EditorView.theme({
  '&': { backgroundColor: '#17110e', color: '#f3e9e2', borderRadius: '20px' },
  '.cm-content': { caretColor: '#ff7a3d', padding: '14px 0' },
  '.cm-gutters': { backgroundColor: '#17110e', color: '#7a675d', border: 'none', paddingLeft: '8px' },
  '.cm-activeLine': { backgroundColor: 'rgb(255 122 61 / 0.07)' },
  '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#ffb067' },
  '&.cm-focused .cm-cursor': { borderLeftColor: '#ff7a3d', borderLeftWidth: '2px' },
  '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: 'rgb(255 122 61 / 0.3) !important' },
  '.cm-matchingBracket': { backgroundColor: 'rgb(255 176 103 / 0.25)', outline: 'none' },
  '.cm-scroller': { borderRadius: '20px' },
}, { dark: true });
const sorot = HighlightStyle.define([
  { tag: [t.keyword, t.controlKeyword, t.operatorKeyword], color: '#ff8f5a', fontWeight: '600' },
  { tag: [t.string, t.special(t.string)], color: '#a7d98a' },
  { tag: [t.number, t.bool, t.null], color: '#f7c873' },
  { tag: [t.comment], color: '#7d6a5f', fontStyle: 'italic' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#7cc7ff' },
  { tag: [t.definition(t.variableName), t.className], color: '#ffd08a' },
  { tag: [t.propertyName], color: '#e7c6ff' },
  { tag: [t.operator, t.punctuation], color: '#cdb9ad' },
]);
const BAHASA_CM = { python: () => python(), javascript: () => javascript(), sql: () => sql(), r: () => StreamLanguage.define(r) };

export function Editor({ nilai, ubah, bahasa, jalankan }: { nilai: string; ubah: (v: string) => void; bahasa: Bahasa; jalankan: () => void }) {
  const ekstensi = useMemo(() => [
    BAHASA_CM[bahasa](), tema, syntaxHighlighting(sorot), EditorView.lineWrapping,
    keymap.of([{ key: 'Mod-Enter', preventDefault: true, run: () => { jalankan(); return true; } }]),
  ], [bahasa, jalankan]);
  return (
    <div className="h-[min(62vh,580px)] min-h-[340px] overflow-hidden rounded-[20px] shadow-melayang ring-1 ring-arang-800">
      <CodeMirror value={nilai} onChange={ubah} extensions={ekstensi} theme="none" height="100%" className="h-full"
        basicSetup={{ tabSize: bahasa === 'python' ? 4 : 2, foldGutter: false, highlightActiveLine: true, autocompletion: true, bracketMatching: true, closeBrackets: true }}
        aria-label="Editor kode" />
    </div>
  );
}
