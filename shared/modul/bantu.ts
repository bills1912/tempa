/** Potongan tes bersama untuk pelajaran Modul Belajar Python. */
export const R = String.raw;

export const LINT = R`
@test("Kode bersih dari catatan PEP 8 (lint)")
def _():
    catatan = lint()
    assert not catatan, "; ".join(f"baris {c['line']} {c['code']}: {c['msg']}" for c in catatan[:3])
`;

export const TANPA_LOOP = (fn: string) => R`
@test("${fn} tanpa loop Python (vektorisasi)")
def _():
    import ast
    f = [n for n in ast.walk(ast.parse(SRC)) if isinstance(n, ast.FunctionDef) and n.name == "${fn}"][0]
    assert not any(isinstance(n, (ast.For, ast.While, ast.ListComp)) for n in ast.walk(f)), "gunakan operasi array"
`;

export const NP = ['numpy'];
export const PD = ['pandas'];
export const SK = ['numpy', 'pandas', 'scikit-learn'];
export const TANPA_SKLEARN = ['sklearn', 'torch', 'tensorflow', 'keras'];
