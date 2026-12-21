/** Helper modul Python format materi + 5 task: pembuat task (keluaran/wajib/tes) dan pengambil teks materi lama. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { h, langkah } from './penjelasan/bantu.ts';
import { PENJELASAN } from './penjelasan/index.ts';
import { PY_PEMULA } from './python-1.ts';
import { PY_NUMPY, PY_PANDAS } from './python-2.ts';
import { PY_EDA } from './python-3.ts';
import { PY_SKLEARN } from './python-4.ts';
import { PY_DARI_NOL, PY_INDUSTRI } from './python-5.ts';
import type { Task } from './tipe.ts';

const R = String.raw;

export const LINT_PY = R`
@test("Kode bersih dari catatan PEP 8 (lint)")
def _():
    catatan = lint()
    assert not catatan, "; ".join(f"baris {c['line']} {c['code']}: {c['msg']}" for c in catatan[:3])
`;

const CEK_KELUARAN = R`
@test("Output program sama persis dengan yang diminta")
def _():
    harap = __HARAP__.split("\n")
    dapat = STDOUT.rstrip("\n").split("\n") if STDOUT.strip("\n") else []
    harap = [b.rstrip() for b in harap]
    dapat = [b.rstrip() for b in dapat]
    for i, (a, b) in enumerate(zip(harap, dapat), 1):
        assert a == b, f"Baris {i} berbeda. Diminta: {a!r} | Dicetak: {b!r}"
    assert len(dapat) <= len(harap), f"Ada baris berlebih mulai baris {len(harap) + 1}: {dapat[len(harap)]!r}"
    assert len(dapat) >= len(harap), f"Kurang baris. Baris {len(dapat) + 1} yang diminta: {harap[len(dapat)]!r}"
`;

const CEK_WAJIB = R`
import io as _io
import re as _re
import tokenize as _tok


def _tanpa_komentar(s):
    try:
        bagian = [t for t in _tok.generate_tokens(_io.StringIO(s).readline) if t.type != _tok.COMMENT]
        return _tok.untokenize(bagian)
    except (_tok.TokenError, SyntaxError):
        return s
`;

type IsianPy = {
  id: string; title: string; minutes?: number; kasus?: string; brief: string[]; hints: string[];
  starter?: string; ref: string; keluaran?: string; wajib?: [string, string][]; tests?: string; panduan: string[]; tugas?: boolean;
  pkgs?: string[]; forbid?: string[]; materiTask?: BlokMateri[];
  /** Nama function/class yang wajib dibuat pengguna (starter hanya berisi comment): dicek lebih dulu agar pesannya jelas. */
  fungsi?: string[]; prelude?: string;
};

const CARA_KELUARAN = 'Tempa menjalankan programmu, lalu membandingkan output-nya baris demi baris dengan output yang diminta.';
const CARA_TES = 'Tempa memanggil function-mu lewat test. Kamu boleh menambahkan `print(...)` untuk mencoba-coba; hasilnya tampil di panel Output.';

export function taskPy(t: IsianPy): Task {
  let tes = t.prelude ? t.prelude.trim() + '\n' : '';
  if (t.fungsi?.length) {
    tes += `\n@test(${JSON.stringify('Sudah membuat ' + t.fungsi.map((f) => '`' + f + '`').join(', '))})\ndef _():\n    for _nama in ${JSON.stringify(t.fungsi)}:\n        assert _nama in globals(), f"Belum ada {_nama}. Tulis sendiri berdasarkan comment di editor."\n`;
  }
  if (t.wajib?.length) {
    tes += CEK_WAJIB;
    for (const [re, pesan] of t.wajib) {
      tes += `\n\n@test(${JSON.stringify(pesan)})\ndef _():\n    assert _re.search(${JSON.stringify(re)}, _tanpa_komentar(SRC), _re.M), "Belum ditemukan di kodemu. Baca lagi instruksinya."\n`;
    }
  }
  if (t.keluaran !== undefined) tes += CEK_KELUARAN.replace('__HARAP__', JSON.stringify(t.keluaran));
  if (t.tests) tes += '\n' + t.tests.trim() + '\n';
  tes += LINT_PY;
  const brief = t.keluaran !== undefined
    ? [...t.brief, 'Output yang diminta:\n```\n' + t.keluaran + '\n```', CARA_KELUARAN]
    : [...t.brief, CARA_TES];
  return {
    id: t.id, title: t.title, minutes: t.minutes ?? 8, kasus: t.kasus, tugas: t.tugas,
    ...(t.pkgs ? { pkgs: t.pkgs } : {}), ...(t.forbid ? { forbid: t.forbid } : {}), ...(t.materiTask ? { materiTask: t.materiTask } : {}),
    brief, hints: t.hints, starter: (t.starter ?? '').trimEnd() + '\n', ref: t.ref.trimEnd() + '\n', tests: tes,
    panduan: [h('Langkah demi langkah'), langkah(...t.panduan)],
  };
}

const LAMA = [PY_PEMULA, PY_NUMPY, PY_PANDAS, PY_EDA, PY_SKLEARN, PY_DARI_NOL, PY_INDUSTRI].flatMap((m) => m.pelajaran);

function sumber(id: string): BlokMateri[] {
  const p = LAMA.find((x) => x.id === id);
  if (!p) throw new Error('pelajaran Python sumber tidak ada: ' + id);
  const x = PENJELASAN[id];
  return [...(x?.awal ?? []), ...(p.materi ?? []), ...(x?.akhir ?? [])];
}

/** Seluruh materi lama satu pelajaran (pengantar + materi + bedah kode), tanpa bagian tujuan dan ringkasan. */
export function isiPy(id: string, ...kecuali: string[]): BlokMateri[] {
  const lewati = new Set(['Yang akan kamu kuasai', 'Ringkasan', ...kecuali]);
  const hasil: BlokMateri[] = [];
  let buang = false;
  for (const b of sumber(id)) {
    if (b.t === 'h') buang = lewati.has(b.teks);
    if (!buang) hasil.push(b);
  }
  return hasil;
}

/** Ref lama (untuk dijadikan contoh di materi). */
export function refLama(id: string): string {
  const p = LAMA.find((x) => x.id === id);
  if (!p) throw new Error('pelajaran Python sumber tidak ada: ' + id);
  return p.ref;
}
