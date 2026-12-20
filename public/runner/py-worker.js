/* Runner Python (Pyodide) — berjalan di Web Worker terisolasi.
 * Server mengirim CSP khusus untuk file ini: tanpa akses ke API aplikasi (connect-src hanya CDN Pyodide).
 */
'use strict';
const PYODIDE_VERSION = '314.0.7';
const INDEX_URL = 'https://cdn.jsdelivr.net/pyodide/v' + PYODIDE_VERSION + '/full/';

const HARNESS = String.raw`
import ast, json, io, time, math, re, sys, types, contextlib, traceback

_SNAKE = re.compile(r"^_*$|^_{0,2}[a-z0-9][a-z0-9_]*$")
_DUNDER = re.compile(r"^__[a-z0-9_]+__$")
_CAP = re.compile(r"^_?[A-Z][A-Za-z0-9]*$")
_MATH = re.compile(r"^[A-Z][0-9]*(_[a-z0-9]+)*$")
_MUTABLE = (ast.List, ast.Dict, ast.Set, ast.ListComp, ast.DictComp, ast.SetComp)


def _ok_var(name):
    return bool(_SNAKE.match(name) or _DUNDER.match(name) or _MATH.match(name))


def lint(src, tree=None):
    """Subset aturan Ruff/pycodestyle/pep8-naming (E501 = 88 kolom, default Ruff)."""
    if tree is None:
        tree = ast.parse(src)
    out = []
    add = lambda line, code, msg: out.append({"line": line, "code": code, "msg": msg})
    lines = src.splitlines()
    for i, raw in enumerate(lines, 1):
        if len(raw) > 88:
            add(i, "E501", f"Baris {len(raw)} karakter (> 88)")
        if raw.rstrip() != raw:
            add(i, "W291", "Spasi di akhir baris")
        lead = raw[: len(raw) - len(raw.lstrip())]
        if "\t" in lead:
            add(i, "W191", "Indentasi memakai tab")
    imported = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            if len(node.names) > 1:
                add(node.lineno, "E401", "Beberapa import dalam satu baris")
            for a in node.names:
                imported[(a.asname or a.name.split(".")[0])] = node.lineno
        elif isinstance(node, ast.ImportFrom):
            if node.module == "__future__":
                continue
            for a in node.names:
                if a.name == "*":
                    add(node.lineno, "F403", "Hindari 'from x import *'")
                else:
                    imported[a.asname or a.name] = node.lineno
        elif isinstance(node, ast.ClassDef):
            if not _CAP.match(node.name):
                add(node.lineno, "N801", f"Nama kelas '{node.name}' harus CapWords")
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            if not (_SNAKE.match(node.name) or _DUNDER.match(node.name)):
                add(node.lineno, "N802", f"Nama fungsi '{node.name}' harus snake_case")
            a = node.args
            for arg in a.posonlyargs + a.args + a.kwonlyargs + [x for x in (a.vararg, a.kwarg) if x]:
                if not _ok_var(arg.arg):
                    add(node.lineno, "N803", f"Argumen '{arg.arg}' harus huruf kecil")
            for d in a.defaults + [x for x in a.kw_defaults if x is not None]:
                is_call = isinstance(d, ast.Call) and isinstance(d.func, ast.Name) and d.func.id in ("list", "dict", "set")
                if isinstance(d, _MUTABLE) or is_call:
                    add(node.lineno, "B006", "Default argumen mutable (gunakan None)")
            body0 = node.body[0]
            stub = isinstance(body0, ast.Expr) and isinstance(getattr(body0, "value", None), ast.Constant) and body0.value.value is Ellipsis
            if body0.lineno == node.lineno and not stub:
                add(node.lineno, "E704", "Isi fungsi pada baris yang sama dengan def")
            seen = set()
            for sub in ast.walk(node):
                targets = []
                if isinstance(sub, ast.Assign):
                    targets = sub.targets
                elif isinstance(sub, (ast.AnnAssign, ast.AugAssign, ast.For)):
                    targets = [sub.target]
                stack = list(targets)
                names = []
                while stack:
                    t = stack.pop()
                    if isinstance(t, ast.Name):
                        names.append(t)
                    elif isinstance(t, (ast.Tuple, ast.List)):
                        stack.extend(t.elts)
                    elif isinstance(t, ast.Starred):
                        stack.append(t.value)
                for nm in names:
                        if not _ok_var(nm.id) and nm.id not in seen:
                            seen.add(nm.id)
                            add(nm.lineno, "N806", f"Variabel '{nm.id}' dalam fungsi harus huruf kecil")
        elif isinstance(node, ast.ExceptHandler) and node.type is None:
            add(node.lineno, "E722", "Bare 'except:' — tangkap exception spesifik")
        elif isinstance(node, ast.Compare):
            for op, comp in zip(node.ops, node.comparators):
                if isinstance(op, (ast.Eq, ast.NotEq)):
                    for side in (node.left, comp):
                        if isinstance(side, ast.Constant) and side.value is None:
                            add(node.lineno, "E711", "Bandingkan dengan None memakai 'is' / 'is not'")
                        elif isinstance(side, ast.Constant) and isinstance(side.value, bool):
                            add(node.lineno, "E712", "Jangan bandingkan dengan True/False memakai ==")
                        elif isinstance(side, ast.Call) and isinstance(side.func, ast.Name) and side.func.id == "type":
                            add(node.lineno, "E721", "Gunakan isinstance(), bukan type(x) == ...")
    used = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Name):
            used.add(node.id)
        elif isinstance(node, ast.Attribute):
            base = node
            while isinstance(base, ast.Attribute):
                base = base.value
            if isinstance(base, ast.Name):
                used.add(base.id)
        elif isinstance(node, ast.Constant) and isinstance(node.value, str):
            used.update(re.findall(r"[A-Za-z_][A-Za-z0-9_]*", node.value)) if len(node.value) < 200 else None
    for name, line in imported.items():
        if name not in used:
            add(line, "F401", f"Import '{name}' tidak dipakai")
    for idx, node in enumerate(tree.body):
        if idx == 0 or not isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            continue
        start = min([node.lineno] + [d.lineno for d in node.decorator_list])
        j, blanks = start - 2, 0
        while j >= 0 and lines[j].strip().startswith("#"):
            j -= 1
        while j >= 0 and lines[j].strip() == "":
            blanks += 1
            j -= 1
        if blanks < 2:
            add(start, "E302", "Butuh 2 baris kosong sebelum definisi tingkat atas")
    uniq, keys = [], set()
    for it in sorted(out, key=lambda x: (x["line"], x["code"])):
        k = (it["line"], it["code"], it["msg"])
        if k not in keys:
            keys.add(k)
            uniq.append(it)
    return uniq[:60]


def close(a, b, tol=1e-6):
    try:
        import numpy as _np
        if isinstance(a, _np.ndarray) or isinstance(b, _np.ndarray):
            a2, b2 = _np.asarray(a, dtype=float), _np.asarray(b, dtype=float)
            return a2.shape == b2.shape and bool(_np.allclose(a2, b2, atol=tol, rtol=tol, equal_nan=True))
    except ImportError:
        pass
    if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
        return len(a) == len(b) and all(close(x, y, tol) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(close(a[k], b[k], tol) for k in a)
    if isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool):
        if math.isnan(a) and math.isnan(b):
            return True
        return abs(a - b) <= tol * max(1.0, abs(b))
    return a == b


def _fmt_exc(e):
    tb = traceback.extract_tb(e.__traceback__)
    where = ""
    for fr in tb:
        if fr.filename in ("<solusi>", "<tes>"):
            where = f" ({'kode kamu' if fr.filename == '<solusi>' else 'tes'} baris {fr.lineno})"
    return f"{type(e).__name__}: {e}{where}"[:600]


def tempa_run(src, test_src, forbid_json):
    forbid = set(json.loads(forbid_json))
    out = io.StringIO()
    res = {"stdout": "", "tests": [], "lint": [], "error": None, "viz": None}
    try:
        tree = ast.parse(src, "<solusi>")
    except SyntaxError as e:
        res["error"] = f"SyntaxError baris {e.lineno}: {e.msg}"
        return json.dumps(res)
    bad = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            bad |= {a.name.split(".")[0] for a in node.names} & forbid
        elif isinstance(node, ast.ImportFrom):
            bad |= {(node.module or "").split(".")[0]} & forbid
    if bad:
        res["error"] = "Import terlarang untuk tantangan from-scratch ini: " + ", ".join(sorted(bad))
        return json.dumps(res)
    res["lint"] = lint(src, tree)
    mod = types.ModuleType("solusi")
    sys.modules["solusi"] = mod
    ns = mod.__dict__
    try:
        with contextlib.redirect_stdout(out):
            exec(compile(tree, "<solusi>", "exec"), ns)
    except Exception as e:
        res["error"] = _fmt_exc(e)
        res["stdout"] = out.getvalue()[-20000:]
        return json.dumps(res)
    registry, box = [], {}

    def test(name):
        def deco(fn):
            registry.append((name, fn))
            return fn
        return deco

    env = dict(ns)
    env.update(test=test, close=close, SRC=src, STDOUT=out.getvalue(), lint=lambda s=None: lint(s or src), viz=lambda v: box.update(v=v))
    try:
        exec(compile(test_src, "<tes>", "exec"), env)
    except Exception as e:
        res["error"] = "Tes gagal dimuat: " + _fmt_exc(e)
        return json.dumps(res)
    for name, fn in registry:
        t1 = time.perf_counter()
        try:
            with contextlib.redirect_stdout(out):
                fn()
            res["tests"].append({"name": name, "ok": True, "msg": "", "ms": round((time.perf_counter() - t1) * 1000, 1)})
        except AssertionError as e:
            res["tests"].append({"name": name, "ok": False, "msg": (str(e) or "Hasil tidak sesuai harapan")[:400], "ms": round((time.perf_counter() - t1) * 1000, 1)})
        except Exception as e:
            res["tests"].append({"name": name, "ok": False, "msg": _fmt_exc(e), "ms": round((time.perf_counter() - t1) * 1000, 1)})
    res["stdout"] = out.getvalue()[-20000:]
    try:
        res["viz"] = json.loads(json.dumps(box.get("v"), default=float))
    except (TypeError, ValueError):
        res["viz"] = None
    return json.dumps(res)
`;

let pyodide = null;
let loading = null;

async function ensure(pkgs) {
  if (!loading) {
    loading = (async () => {
      importScripts(INDEX_URL + 'pyodide.js');
      // eslint-disable-next-line no-undef
      pyodide = await loadPyodide({ indexURL: INDEX_URL });
      pyodide.runPython(HARNESS);
    })();
  }
  await loading;
  if (pkgs && pkgs.length) await pyodide.loadPackage(pkgs);
}

self.onmessage = async (ev) => {
  const msg = ev.data;
  if (!msg || typeof msg !== 'object' || typeof msg.id !== 'number') return;
  try {
    if (msg.type === 'warm') {
      await ensure([]);
      self.postMessage({ id: msg.id, type: 'ready', version: pyodide.version });
      return;
    }
    if (msg.type !== 'run' || typeof msg.code !== 'string' || typeof msg.tests !== 'string') return;
    const pkgs = Array.isArray(msg.pkgs) ? msg.pkgs.filter(p => /^[a-z0-9_-]{1,40}$/.test(p)) : [];
    const forbid = Array.isArray(msg.forbid) ? msg.forbid.filter(p => typeof p === 'string') : [];
    await ensure(pkgs);
    const run = pyodide.globals.get('tempa_run');
    const t0 = performance.now();
    const raw = run(msg.code.slice(0, 200000), msg.tests, JSON.stringify(forbid));
    run.destroy();
    const res = JSON.parse(raw);
    res.ms = Math.round(performance.now() - t0);
    self.postMessage({ id: msg.id, type: 'result', result: res });
  } catch (e) {
    self.postMessage({ id: msg.id, type: 'result', result: { error: 'Runtime: ' + String(e && e.message || e).slice(0, 600), tests: [], lint: [] } });
  }
};
