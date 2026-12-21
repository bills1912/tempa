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

const TORCH_MINI = String.raw`
import sys as _sys
import types as _types
import math as _math
import contextlib as _contextlib
import numpy as _np

torch = _types.ModuleType("torch")
torch.__version__ = "2.0-mini"
torch.__doc__ = "Mini PyTorch untuk browser: subset API PyTorch di atas NumPy."


class dtype:
    def __init__(self, nama, np_dtype, mengambang):
        self.nama = nama
        self.np = _np.dtype(np_dtype)
        self.is_floating_point = mengambang

    def __repr__(self):
        return "torch." + self.nama


float32 = dtype("float32", _np.float32, True)
float64 = dtype("float64", _np.float64, True)
float16 = dtype("float16", _np.float16, True)
int64 = dtype("int64", _np.int64, False)
int32 = dtype("int32", _np.int32, False)
uint8 = dtype("uint8", _np.uint8, False)
bool_ = dtype("bool", _np.bool_, False)
_SEMUA_DTYPE = [float32, float64, float16, int64, int32, uint8, bool_]


def _dtype_dari_np(d):
    d = _np.dtype(d)
    for x in _SEMUA_DTYPE:
        if x.np == d:
            return x
    if d.kind == "f":
        return float64
    if d.kind in "iu":
        return int64
    return float32


def _np_dtype(d):
    if d is None:
        return None
    if isinstance(d, dtype):
        return d.np
    if d is float:
        return _np.float32
    if d is int:
        return _np.int64
    if d is bool:
        return _np.bool_
    return _np.dtype(d)


class Size(tuple):
    def numel(self):
        n = 1
        for s in self:
            n *= s
        return n

    def __repr__(self):
        return "torch.Size([" + ", ".join(str(s) for s in self) + "])"


class device:
    def __init__(self, nama="cpu"):
        self.type = str(nama).split(":")[0]

    def __repr__(self):
        return "device(type='" + self.type + "')"

    def __eq__(self, lain):
        return str(lain) == self.type or getattr(lain, "type", None) == self.type

    def __str__(self):
        return self.type


_status = {"grad": True}
_rng = [_np.random.default_rng()]


def manual_seed(seed):
    _rng[0] = _np.random.default_rng(int(seed))
    _np.random.seed(int(seed) % (2 ** 32))
    return None


def is_grad_enabled():
    return _status["grad"]


class _GradMode:
    def __init__(self, aktif):
        self.aktif = aktif

    def __enter__(self):
        self.lama = _status["grad"]
        _status["grad"] = self.aktif

    def __exit__(self, *a):
        _status["grad"] = self.lama
        return False

    def __call__(self, fn):
        aktif = self.aktif

        def bungkus(*args, **kwargs):
            with _GradMode(aktif):
                return fn(*args, **kwargs)
        bungkus.__name__ = getattr(fn, "__name__", "fn")
        bungkus.__doc__ = getattr(fn, "__doc__", None)
        return bungkus


def no_grad():
    return _GradMode(False)


def enable_grad():
    return _GradMode(True)


def set_grad_enabled(mode):
    return _GradMode(bool(mode))


inference_mode = no_grad


def _unbroadcast(g, shape):
    while g.ndim > len(shape):
        g = g.sum(axis=0)
    for i, s in enumerate(shape):
        if s == 1 and g.shape[i] != 1:
            g = g.sum(axis=i, keepdims=True)
    return g.reshape(shape)


def _jadi_array(x, d=None):
    if isinstance(x, Tensor):
        a = x._a
    elif isinstance(x, (list, tuple)) and any(isinstance(e, Tensor) for e in _ratakan(x)):
        a = _np.array(_lepas(x))
    else:
        a = _np.asarray(x)
    if d is not None:
        return a.astype(_np_dtype(d))
    if a.dtype == _np.float64 and not isinstance(x, _np.ndarray) and not isinstance(x, Tensor):
        a = a.astype(_np.float32)
    elif a.dtype.kind in "iu" and a.dtype != _np.uint8:
        a = a.astype(_np.int64)
    elif a.dtype.kind not in "fiub":
        a = a.astype(_np.float32)
    return a


def _ratakan(x):
    for e in x:
        if isinstance(e, (list, tuple)):
            yield from _ratakan(e)
        else:
            yield e


def _lepas(x):
    if isinstance(x, Tensor):
        return x._a
    if isinstance(x, (list, tuple)):
        return [_lepas(e) for e in x]
    return x


def _tensor_hasil(a, induk, mundur, rujuk=None):
    perlu = _status["grad"] and any(isinstance(p, Tensor) and p.requires_grad for p in induk)
    t = Tensor._buat(a, perlu)
    if perlu:
        t._induk = tuple(p for p in induk if isinstance(p, Tensor))
        t._mundur = mundur
        t.grad_fn = _GradFn(rujuk or "Backward")
    return t


class _GradFn:
    def __init__(self, nama):
        self.nama = nama

    def name(self):
        return self.nama

    def __repr__(self):
        return "<" + self.nama + ">"


def _promosi(a, b, ta, tb):
    hasil_float = a.dtype.kind == "f" or b.dtype.kind == "f"
    ada64 = (ta and a.dtype == _np.float64 and a.ndim > 0) or (tb and b.dtype == _np.float64 and b.ndim > 0)
    return hasil_float, ada64


def _rapikan_dtype(hasil, a, b, ta, tb):
    if hasil.dtype == _np.float64:
        a64 = ta and a.dtype == _np.float64
        b64 = tb and b.dtype == _np.float64
        if not (a64 or b64):
            return hasil.astype(_np.float32)
    return hasil


def _ke_tensor(x, acuan=None):
    if isinstance(x, Tensor):
        return x
    a = _np.asarray(x)
    if acuan is not None and acuan._a.dtype.kind == "f" and a.dtype.kind in "fiub":
        a = a.astype(acuan._a.dtype)
    elif a.dtype == _np.float64:
        a = a.astype(_np.float32)
    return Tensor._buat(a, False)


class _HasilMaks(tuple):
    @property
    def values(self):
        return self[0]

    @property
    def indices(self):
        return self[1]


class Tensor:
    __array_priority__ = 1000

    def __init__(self, data=None, *ukuran):
        if isinstance(data, int) and not isinstance(data, bool):
            self._a = _np.zeros((data,) + tuple(ukuran), dtype=_np.float32)
        elif data is None:
            self._a = _np.zeros((0,), dtype=_np.float32)
        else:
            self._a = _jadi_array(data).astype(_np.float32)
        self.requires_grad = False
        self.grad = None
        self._induk = ()
        self._mundur = None
        self.grad_fn = None
        self._nama = None

    @classmethod
    def _buat(cls, a, perlu=False):
        t = object.__new__(cls)
        t._a = a if isinstance(a, _np.ndarray) else _np.asarray(a)
        t.requires_grad = bool(perlu)
        t.grad = None
        t._induk = ()
        t._mundur = None
        t.grad_fn = None
        t._nama = None
        return t

    @property
    def data(self):
        return Tensor._buat(self._a, False)

    @data.setter
    def data(self, nilai):
        self._a = _jadi_array(nilai) if not isinstance(nilai, Tensor) else nilai._a

    @property
    def shape(self):
        return Size(self._a.shape)

    def size(self, dim=None):
        if dim is None:
            return Size(self._a.shape)
        return self._a.shape[dim]

    def dim(self):
        return self._a.ndim

    @property
    def ndim(self):
        return self._a.ndim

    def numel(self):
        return int(self._a.size)

    def nelement(self):
        return int(self._a.size)

    @property
    def dtype(self):
        return _dtype_dari_np(self._a.dtype)

    @property
    def device(self):
        return device("cpu")

    @property
    def is_leaf(self):
        return self._mundur is None

    def is_floating_point(self):
        return self._a.dtype.kind == "f"

    def __repr__(self):
        a = self._a
        if a.dtype.kind == "f":
            hingga = a[_np.isfinite(a)]
            bulat = hingga.size == 0 or bool(_np.all(hingga == _np.round(hingga)))
            besar = hingga.size > 0 and (_np.abs(hingga).max() >= 1e8 or (_np.abs(hingga[hingga != 0]).min() < 1e-4 if _np.any(hingga != 0) else False))

            def fmt(v):
                if not _np.isfinite(v):
                    return "nan" if _np.isnan(v) else ("inf" if v > 0 else "-inf")
                if besar:
                    return "%.4e" % v
                if bulat:
                    return "%d." % v
                return "%.4f" % v
            isi = fmt(a.item()) if a.ndim == 0 else _np.array2string(a, separator=", ", formatter={"float_kind": fmt}, prefix="tensor(", threshold=1000)
        elif a.ndim == 0:
            isi = repr(a.item())
        else:
            isi = _np.array2string(a, separator=", ", prefix="tensor(", threshold=1000)
            if a.dtype == _np.bool_:
                isi = isi.replace("True", "True").replace("False", "False")
        ekstra = ""
        if a.dtype.kind == "f" and a.dtype != _np.float32:
            ekstra = ", dtype=" + repr(self.dtype)
        if a.dtype.kind in "iu" and a.dtype != _np.int64:
            ekstra = ", dtype=" + repr(self.dtype)
        if self.grad_fn is not None:
            ekstra += ", grad_fn=" + repr(self.grad_fn)
        elif self.requires_grad:
            ekstra += ", requires_grad=True"
        return "tensor(" + isi + ekstra + ")"

    __str__ = __repr__

    def __array__(self, dtype=None, copy=None):
        if dtype is not None:
            return self._a.astype(dtype)
        return self._a

    def __len__(self):
        if self._a.ndim == 0:
            raise TypeError("len() of a 0-d tensor")
        return self._a.shape[0]

    def __iter__(self):
        for i in range(len(self)):
            yield self[i]

    def __bool__(self):
        if self._a.size != 1:
            raise RuntimeError("Boolean value of Tensor with more than one value is ambiguous")
        return bool(self._a.reshape(-1)[0])

    def __float__(self):
        return float(self.item())

    def __int__(self):
        return int(self.item())

    def __index__(self):
        return int(self.item())

    def __format__(self, spek):
        if self._a.size == 1:
            return format(self.item(), spek)
        return format(repr(self), spek)

    def __hash__(self):
        return id(self)

    def item(self):
        if self._a.size != 1:
            raise RuntimeError("a Tensor with " + str(self._a.size) + " elements cannot be converted to Scalar")
        return self._a.reshape(-1)[0].item()

    def tolist(self):
        return self._a.tolist()

    def numpy(self):
        if self.requires_grad:
            raise RuntimeError("Can't call numpy() on Tensor that requires grad. Use tensor.detach().numpy() instead.")
        return self._a

    def detach(self):
        return Tensor._buat(self._a, False)

    def clone(self):
        def mundur(g):
            return (g,)
        return _tensor_hasil(self._a.copy(), (self,), mundur, "CloneBackward0")

    def cpu(self):
        return self

    def cuda(self):
        return self

    def to(self, *args, **kwargs):
        target = kwargs.get("dtype")
        for x in args:
            if isinstance(x, dtype):
                target = x
        if target is not None:
            return self.type_as_dtype(target)
        return self

    def type_as_dtype(self, d):
        nd = _np_dtype(d)
        if self._a.dtype == nd:
            return self

        def mundur(g):
            return (g.astype(self._a.dtype),)
        return _tensor_hasil(self._a.astype(nd), (self,), mundur, "ToCopyBackward0")

    def float(self):
        return self.type_as_dtype(float32)

    def double(self):
        return self.type_as_dtype(float64)

    def long(self):
        return self.type_as_dtype(int64)

    def int(self):
        return self.type_as_dtype(int32)

    def bool(self):
        return self.type_as_dtype(bool_)

    def type(self, d=None):
        if d is None:
            return "torch." + {"f": "Float", "i": "Long", "b": "Bool", "u": "Byte"}.get(self._a.dtype.kind, "") + "Tensor"
        return self.type_as_dtype(d)

    def requires_grad_(self, mode=True):
        self.requires_grad = bool(mode)
        return self

    def retain_grad(self):
        self._simpan_grad = True
        return self

    def backward(self, gradient=None, retain_graph=None):
        if not self.requires_grad:
            raise RuntimeError("element 0 of tensors does not require grad and does not have a grad_fn")
        if gradient is None:
            if self._a.size != 1:
                raise RuntimeError("grad can be implicitly created only for scalar outputs")
            g0 = _np.ones_like(self._a, dtype=self._a.dtype)
        else:
            g0 = _jadi_array(gradient).astype(self._a.dtype).reshape(self._a.shape)
        urut, dilihat = [], set()
        tumpuk = [(self, False)]
        while tumpuk:
            t, selesai = tumpuk.pop()
            if selesai:
                urut.append(t)
                continue
            if id(t) in dilihat:
                continue
            dilihat.add(id(t))
            tumpuk.append((t, True))
            for p in t._induk:
                if p.requires_grad and id(p) not in dilihat:
                    tumpuk.append((p, False))
        grads = {id(self): g0}
        for t in reversed(urut):
            g = grads.pop(id(t), None)
            if g is None:
                continue
            if t._mundur is None:
                ga = g.astype(t._a.dtype) if t._a.dtype.kind == "f" else g
                t.grad = Tensor._buat(ga.copy(), False) if t.grad is None else Tensor._buat(t.grad._a + ga, False)
                continue
            if getattr(t, "_simpan_grad", False):
                t.grad = Tensor._buat(g.copy(), False) if t.grad is None else Tensor._buat(t.grad._a + g, False)
            hasil = t._mundur(g)
            for p, gp in zip(t._induk, hasil):
                if gp is None or not p.requires_grad:
                    continue
                gp = _np.asarray(gp)
                if gp.shape != p._a.shape:
                    gp = _unbroadcast(gp, p._a.shape)
                if id(p) in grads:
                    grads[id(p)] = grads[id(p)] + gp
                else:
                    grads[id(p)] = gp
            if not retain_graph:
                pass

    def zero_(self):
        self._a[...] = 0
        return self

    def fill_(self, nilai):
        self._a[...] = nilai
        return self

    def normal_(self, mean=0.0, std=1.0):
        self._a[...] = _rng[0].normal(mean, std, self._a.shape)
        return self

    def uniform_(self, a=0.0, b=1.0):
        self._a[...] = _rng[0].uniform(a, b, self._a.shape)
        return self

    def copy_(self, lain):
        self._a[...] = _jadi_array(lain)
        return self

    def _inplace(self, lain, op):
        if _status["grad"] and self.requires_grad and self.is_leaf:
            raise RuntimeError("a leaf Variable that requires grad is being used in an in-place operation.")
        b = lain._a if isinstance(lain, Tensor) else _np.asarray(lain)
        hasil = op(self._a, b)
        self._a[...] = hasil.astype(self._a.dtype) if hasattr(hasil, "astype") else hasil
        return self

    def __iadd__(self, lain):
        return self._inplace(lain, _np.add)

    def __isub__(self, lain):
        return self._inplace(lain, _np.subtract)

    def __imul__(self, lain):
        return self._inplace(lain, _np.multiply)

    def __itruediv__(self, lain):
        return self._inplace(lain, _np.true_divide)

    def add_(self, lain, alpha=1):
        return self._inplace(lain, lambda a, b: a + alpha * b)

    def sub_(self, lain, alpha=1):
        return self._inplace(lain, lambda a, b: a - alpha * b)

    def mul_(self, lain):
        return self._inplace(lain, _np.multiply)

    def div_(self, lain):
        return self._inplace(lain, _np.true_divide)

    def clamp_(self, min=None, max=None):
        self._a[...] = _np.clip(self._a, min, max)
        return self

    def _biner(self, lain, fungsi, turunan, nama, balik=False):
        ta, tb = True, isinstance(lain, Tensor)
        b = lain if tb else _ke_tensor(lain, self)
        x, y = (b, self) if balik else (self, b)
        a1, b1 = x._a, y._a
        hasil = _np.asarray(fungsi(a1, b1))
        if balik:
            hasil = _rapikan_dtype(hasil, a1, b1, tb, ta)
        else:
            hasil = _rapikan_dtype(hasil, a1, b1, ta, tb)

        def mundur(g):
            ga, gb = turunan(g, a1, b1, hasil)
            return (ga, gb)
        return _tensor_hasil(hasil, (x, y), mundur, nama)

    def __add__(self, lain):
        return self._biner(lain, _np.add, lambda g, a, b, h: (g, g), "AddBackward0")

    def __radd__(self, lain):
        return self._biner(lain, _np.add, lambda g, a, b, h: (g, g), "AddBackward0", True)

    def __sub__(self, lain):
        return self._biner(lain, _np.subtract, lambda g, a, b, h: (g, -g), "SubBackward0")

    def __rsub__(self, lain):
        return self._biner(lain, _np.subtract, lambda g, a, b, h: (g, -g), "SubBackward0", True)

    def __mul__(self, lain):
        return self._biner(lain, _np.multiply, lambda g, a, b, h: (g * b, g * a), "MulBackward0")

    def __rmul__(self, lain):
        return self._biner(lain, _np.multiply, lambda g, a, b, h: (g * b, g * a), "MulBackward0", True)

    def __truediv__(self, lain):
        return self._biner(lain, _np.true_divide, lambda g, a, b, h: (g / b, -g * a / (b * b)), "DivBackward0")

    def __rtruediv__(self, lain):
        return self._biner(lain, _np.true_divide, lambda g, a, b, h: (g / b, -g * a / (b * b)), "DivBackward0", True)

    def __floordiv__(self, lain):
        return self._biner(lain, _np.floor_divide, lambda g, a, b, h: (None, None), "FloorDivBackward")

    def __mod__(self, lain):
        return self._biner(lain, _np.mod, lambda g, a, b, h: (g, None), "RemainderBackward0")

    def __pow__(self, lain):
        def turunan(g, a, b, h):
            ga = g * b * _np.power(a, b - 1)
            with _np.errstate(divide="ignore", invalid="ignore"):
                gb = g * h * _np.log(_np.where(a > 0, a, 1))
            return ga, gb
        return self._biner(lain, _np.power, turunan, "PowBackward0")

    def __rpow__(self, lain):
        def turunan(g, a, b, h):
            with _np.errstate(divide="ignore", invalid="ignore"):
                return g * b * _np.power(a, b - 1), g * h * _np.log(_np.where(a > 0, a, 1))
        return self._biner(lain, _np.power, turunan, "PowBackward0", True)

    def __neg__(self):
        def mundur(g):
            return (-g,)
        return _tensor_hasil(-self._a, (self,), mundur, "NegBackward0")

    def __pos__(self):
        return self

    def __abs__(self):
        return self.abs()

    def __matmul__(self, lain):
        return matmul(self, lain)

    def __rmatmul__(self, lain):
        return matmul(_ke_tensor(lain, self), self)

    def _banding(self, lain, op):
        b = lain._a if isinstance(lain, Tensor) else _np.asarray(lain)
        return Tensor._buat(_np.asarray(op(self._a, b)), False)

    def __eq__(self, lain):
        return self._banding(lain, _np.equal)

    def __ne__(self, lain):
        return self._banding(lain, _np.not_equal)

    def __lt__(self, lain):
        return self._banding(lain, _np.less)

    def __le__(self, lain):
        return self._banding(lain, _np.less_equal)

    def __gt__(self, lain):
        return self._banding(lain, _np.greater)

    def __ge__(self, lain):
        return self._banding(lain, _np.greater_equal)

    def __and__(self, lain):
        return self._banding(lain, _np.logical_and if self._a.dtype == _np.bool_ else _np.bitwise_and)

    def __or__(self, lain):
        return self._banding(lain, _np.logical_or if self._a.dtype == _np.bool_ else _np.bitwise_or)

    def __invert__(self):
        return Tensor._buat(_np.logical_not(self._a) if self._a.dtype == _np.bool_ else ~self._a, False)

    def eq(self, lain):
        return self == lain

    def ne(self, lain):
        return self != lain

    def gt(self, lain):
        return self > lain

    def lt(self, lain):
        return self < lain

    def ge(self, lain):
        return self >= lain

    def le(self, lain):
        return self <= lain

    def add(self, lain, alpha=1):
        return self + lain * alpha if alpha != 1 else self + lain

    def sub(self, lain, alpha=1):
        return self - lain * alpha if alpha != 1 else self - lain

    def mul(self, lain):
        return self * lain

    def div(self, lain):
        return self / lain

    def pow(self, lain):
        return self ** lain

    def matmul(self, lain):
        return matmul(self, lain)

    def mm(self, lain):
        return matmul(self, lain)

    def dot(self, lain):
        return matmul(self, lain)

    def _uner(self, f, df, nama):
        a = self._a
        h = f(a)

        def mundur(g):
            return (g * df(a, h),)
        return _tensor_hasil(h, (self,), mundur, nama)

    def exp(self):
        return self._uner(_np.exp, lambda a, h: h, "ExpBackward0")

    def log(self):
        return self._uner(_np.log, lambda a, h: 1.0 / a, "LogBackward0")

    def sqrt(self):
        return self._uner(_np.sqrt, lambda a, h: 0.5 / h, "SqrtBackward0")

    def abs(self):
        return self._uner(_np.abs, lambda a, h: _np.sign(a), "AbsBackward0")

    def sin(self):
        return self._uner(_np.sin, lambda a, h: _np.cos(a), "SinBackward0")

    def cos(self):
        return self._uner(_np.cos, lambda a, h: -_np.sin(a), "CosBackward0")

    def tanh(self):
        return self._uner(_np.tanh, lambda a, h: 1 - h * h, "TanhBackward0")

    def sigmoid(self):
        def f(a):
            return (1.0 / (1.0 + _np.exp(-_np.clip(a, -60, 60)))).astype(a.dtype)
        return self._uner(f, lambda a, h: h * (1 - h), "SigmoidBackward0")

    def relu(self):
        return self._uner(lambda a: _np.maximum(a, 0).astype(a.dtype), lambda a, h: (a > 0).astype(a.dtype), "ReluBackward0")

    def square(self):
        return self * self

    def neg(self):
        return -self

    def clamp(self, min=None, max=None):
        a = self._a
        h = _np.clip(a, min, max)

        def mundur(g):
            m = _np.ones_like(a, dtype=bool)
            if min is not None:
                m &= a >= min
            if max is not None:
                m &= a <= max
            return (g * m,)
        return _tensor_hasil(h, (self,), mundur, "ClampBackward1")

    clip = clamp

    def _sumbu(self, dim):
        if dim is None:
            return None
        if isinstance(dim, (list, tuple)):
            return tuple(d % max(self._a.ndim, 1) for d in dim)
        return dim % max(self._a.ndim, 1)

    def sum(self, dim=None, keepdim=False, dtype=None):
        a = self._a
        ax = self._sumbu(dim)
        h = _np.asarray(a.sum(axis=ax, keepdims=keepdim))
        if a.dtype == _np.bool_:
            h = h.astype(_np.int64)

        def mundur(g):
            if ax is not None and not keepdim:
                g = _np.expand_dims(g, ax)
            return (_np.broadcast_to(g, a.shape),)
        return _tensor_hasil(h, (self,), mundur, "SumBackward0")

    def mean(self, dim=None, keepdim=False, dtype=None):
        a = self._a
        if a.dtype.kind != "f":
            raise RuntimeError("mean(): could not infer output dtype. Input dtype must be either a floating point or complex dtype. Got: " + self.dtype.nama.capitalize())
        ax = self._sumbu(dim)
        h = _np.asarray(a.mean(axis=ax, keepdims=keepdim)).astype(a.dtype)
        n = a.size / max(h.size, 1) if not keepdim else a.size / max(h.size, 1)

        def mundur(g):
            if ax is not None and not keepdim:
                g = _np.expand_dims(g, ax)
            return (_np.broadcast_to(g, a.shape) / n,)
        return _tensor_hasil(h, (self,), mundur, "MeanBackward0")

    def var(self, dim=None, keepdim=False, unbiased=True, correction=None):
        koreksi = correction if correction is not None else (1 if unbiased else 0)
        rata = self.mean(dim=dim, keepdim=True)
        d = self - rata
        n = self._a.size if dim is None else _np.prod([self._a.shape[i] for i in (dim if isinstance(dim, (list, tuple)) else [dim])])
        return (d * d).sum(dim=dim, keepdim=keepdim) / (n - koreksi)

    def std(self, dim=None, keepdim=False, unbiased=True, correction=None):
        return self.var(dim=dim, keepdim=keepdim, unbiased=unbiased, correction=correction).sqrt()

    def _ekstrem(self, dim, keepdim, maks):
        a = self._a
        if dim is None:
            idx = int(_np.argmax(a) if maks else _np.argmin(a))
            h = _np.asarray(a.reshape(-1)[idx])

            def mundur(g):
                z = _np.zeros(a.size, dtype=a.dtype)
                z[idx] = g
                return (z.reshape(a.shape),)
            return _tensor_hasil(h, (self,), mundur, "MaxBackward1" if maks else "MinBackward1")
        ax = dim % a.ndim
        idx = _np.argmax(a, axis=ax) if maks else _np.argmin(a, axis=ax)
        h = _np.take_along_axis(a, _np.expand_dims(idx, ax), axis=ax)
        if not keepdim:
            h = _np.squeeze(h, ax)

        def mundur(g):
            z = _np.zeros_like(a)
            gg = g if keepdim else _np.expand_dims(g, ax)
            _np.put_along_axis(z, _np.expand_dims(idx, ax), gg, axis=ax)
            return (z,)
        nilai = _tensor_hasil(h, (self,), mundur, "MaxBackward0" if maks else "MinBackward0")
        indeks = Tensor._buat(idx.astype(_np.int64) if not keepdim else _np.expand_dims(idx, ax).astype(_np.int64))
        return _HasilMaks((nilai, indeks))

    def max(self, dim=None, keepdim=False):
        if isinstance(dim, Tensor):
            return maximum(self, dim)
        return self._ekstrem(dim, keepdim, True)

    def min(self, dim=None, keepdim=False):
        if isinstance(dim, Tensor):
            return minimum(self, dim)
        return self._ekstrem(dim, keepdim, False)

    def argmax(self, dim=None, keepdim=False):
        if dim is None:
            return Tensor._buat(_np.asarray(_np.argmax(self._a), dtype=_np.int64))
        h = _np.argmax(self._a, axis=dim)
        return Tensor._buat((_np.expand_dims(h, dim) if keepdim else h).astype(_np.int64))

    def argmin(self, dim=None, keepdim=False):
        if dim is None:
            return Tensor._buat(_np.asarray(_np.argmin(self._a), dtype=_np.int64))
        h = _np.argmin(self._a, axis=dim)
        return Tensor._buat((_np.expand_dims(h, dim) if keepdim else h).astype(_np.int64))

    def argsort(self, dim=-1, descending=False):
        h = _np.argsort(-self._a if descending else self._a, axis=dim, kind="stable")
        return Tensor._buat(h.astype(_np.int64))

    def softmax(self, dim):
        return softmax(self, dim)

    def log_softmax(self, dim):
        return log_softmax(self, dim)

    def reshape(self, *bentuk):
        if len(bentuk) == 1 and isinstance(bentuk[0], (tuple, list)):
            bentuk = tuple(bentuk[0])
        a = self._a
        h = a.reshape(bentuk)

        def mundur(g):
            return (g.reshape(a.shape),)
        return _tensor_hasil(h, (self,), mundur, "ViewBackward0")

    view = reshape

    def view_as(self, lain):
        return self.reshape(lain.shape)

    def flatten(self, start_dim=0, end_dim=-1):
        s = list(self._a.shape)
        if not s:
            return self.reshape(1)
        e = end_dim % len(s)
        baru = s[:start_dim] + [int(_np.prod(s[start_dim:e + 1]))] + s[e + 1:]
        return self.reshape(tuple(baru))

    def squeeze(self, dim=None):
        if dim is None:
            return self.reshape(tuple(x for x in self._a.shape if x != 1))
        s = list(self._a.shape)
        if s[dim] == 1:
            s.pop(dim)
        return self.reshape(tuple(s))

    def unsqueeze(self, dim):
        s = list(self._a.shape)
        dim = dim if dim >= 0 else len(s) + 1 + dim
        s.insert(dim, 1)
        return self.reshape(tuple(s))

    def transpose(self, d0, d1):
        a = self._a

        def mundur(g):
            return (_np.swapaxes(g, d0, d1),)
        return _tensor_hasil(_np.swapaxes(a, d0, d1), (self,), mundur, "TransposeBackward0")

    def permute(self, *urut):
        if len(urut) == 1 and isinstance(urut[0], (tuple, list)):
            urut = tuple(urut[0])
        balik = _np.argsort(urut)

        def mundur(g):
            return (_np.transpose(g, balik),)
        return _tensor_hasil(_np.transpose(self._a, urut), (self,), mundur, "PermuteBackward0")

    def t(self):
        if self._a.ndim < 2:
            return self
        return self.transpose(0, 1)

    @property
    def T(self):
        if self._a.ndim < 2:
            return self
        return self.permute(tuple(range(self._a.ndim - 1, -1, -1)))

    def expand(self, *bentuk):
        if len(bentuk) == 1 and isinstance(bentuk[0], (tuple, list)):
            bentuk = tuple(bentuk[0])
        bentuk = tuple(self._a.shape[i - (len(bentuk) - self._a.ndim)] if b == -1 else b for i, b in enumerate(bentuk))
        a = self._a

        def mundur(g):
            return (_unbroadcast(g, a.shape),)
        return _tensor_hasil(_np.broadcast_to(a, bentuk).copy(), (self,), mundur, "ExpandBackward0")

    def repeat(self, *ulang):
        if len(ulang) == 1 and isinstance(ulang[0], (tuple, list)):
            ulang = tuple(ulang[0])
        return Tensor._buat(_np.tile(self._a, ulang), False)

    def _kunci(self, k):
        if isinstance(k, Tensor):
            return k._a
        if isinstance(k, tuple):
            return tuple(self._kunci(x) for x in k)
        if isinstance(k, list):
            return _np.asarray([x._a if isinstance(x, Tensor) else x for x in k])
        return k

    def __getitem__(self, k):
        kk = self._kunci(k)
        a = self._a
        h = a[kk]

        def mundur(g):
            z = _np.zeros_like(a)
            _np.add.at(z, kk, g)
            return (z,)
        return _tensor_hasil(_np.array(h), (self,), mundur, "IndexBackward0")

    def __setitem__(self, k, nilai):
        if _status["grad"] and self.requires_grad and self.is_leaf:
            raise RuntimeError("a leaf Variable that requires grad is being used in an in-place operation.")
        self._a[self._kunci(k)] = nilai._a if isinstance(nilai, Tensor) else nilai

    def masked_fill(self, mask, nilai):
        m = mask._a if isinstance(mask, Tensor) else _np.asarray(mask)

        def mundur(g):
            return (_np.where(m, 0, g),)
        return _tensor_hasil(_np.where(m, nilai, self._a).astype(self._a.dtype), (self,), mundur, "MaskedFillBackward0")

    def unique(self, return_counts=False):
        if return_counts:
            u, c = _np.unique(self._a, return_counts=True)
            return Tensor._buat(u), Tensor._buat(c.astype(_np.int64))
        return Tensor._buat(_np.unique(self._a))

    def bincount(self, minlength=0):
        return Tensor._buat(_np.bincount(self._a.astype(_np.int64), minlength=minlength).astype(_np.int64))

    def round(self, decimals=0):
        return Tensor._buat(_np.round(self._a, decimals), False)

    def floor(self):
        return Tensor._buat(_np.floor(self._a), False)

    def all(self):
        return Tensor._buat(_np.asarray(bool(_np.all(self._a))))

    def any(self):
        return Tensor._buat(_np.asarray(bool(_np.any(self._a))))

    def nonzero(self):
        return Tensor._buat(_np.argwhere(self._a).astype(_np.int64))

    def isnan(self):
        return Tensor._buat(_np.isnan(self._a))

    def norm(self, p=2):
        if p == 2:
            return (self * self).sum().sqrt()
        return (self.abs() ** p).sum() ** (1.0 / p)

    def contiguous(self):
        return self

    def chunk(self, n, dim=0):
        return split(self, int(_math.ceil(self._a.shape[dim] / n)), dim)

    def split(self, ukuran, dim=0):
        return split(self, ukuran, dim)


def _buat_tensor(a, requires_grad=False):
    t = Tensor._buat(a, requires_grad)
    return t


def tensor(data, dtype=None, requires_grad=False, device=None):
    a = _jadi_array(data, dtype)
    if isinstance(data, _np.ndarray) and dtype is None:
        a = _np.array(data)
    else:
        a = _np.array(a)
    if requires_grad and a.dtype.kind != "f":
        raise RuntimeError("Only Tensors of floating point and complex dtype can require gradients")
    return Tensor._buat(a, requires_grad)


def as_tensor(data, dtype=None, device=None):
    if isinstance(data, Tensor) and dtype is None:
        return data
    return tensor(data, dtype=dtype)


def from_numpy(a):
    if not isinstance(a, _np.ndarray):
        raise TypeError("expected np.ndarray (got " + type(a).__name__ + ")")
    return Tensor._buat(a, False)


def _bentuk(ukuran):
    if len(ukuran) == 1 and isinstance(ukuran[0], (tuple, list, Size)):
        return tuple(ukuran[0])
    return tuple(int(x) for x in ukuran)


def _pabrik(f):
    def buat(*ukuran, dtype=None, requires_grad=False, device=None, generator=None):
        d = _np_dtype(dtype) or _np.float32
        return Tensor._buat(_np.asarray(f(_bentuk(ukuran))).astype(d), requires_grad)
    return buat


zeros = _pabrik(lambda s: _np.zeros(s))
ones = _pabrik(lambda s: _np.ones(s))
empty = _pabrik(lambda s: _np.zeros(s))
randn = _pabrik(lambda s: _rng[0].standard_normal(s))
rand = _pabrik(lambda s: _rng[0].random(s))


def full(ukuran, nilai, dtype=None, requires_grad=False):
    d = _np_dtype(dtype) or (_np.float32 if isinstance(nilai, float) else _np.int64)
    return Tensor._buat(_np.full(tuple(ukuran), nilai, dtype=d), requires_grad)


def zeros_like(t, dtype=None, requires_grad=False):
    return Tensor._buat(_np.zeros_like(t._a, dtype=_np_dtype(dtype)), requires_grad)


def ones_like(t, dtype=None, requires_grad=False):
    return Tensor._buat(_np.ones_like(t._a, dtype=_np_dtype(dtype)), requires_grad)


def randn_like(t):
    return Tensor._buat(_rng[0].standard_normal(t._a.shape).astype(t._a.dtype))


def rand_like(t):
    return Tensor._buat(_rng[0].random(t._a.shape).astype(t._a.dtype))


def randint(low, high=None, size=None, dtype=None, generator=None):
    if high is None:
        low, high = 0, low
    return Tensor._buat(_rng[0].integers(low, high, size=tuple(size)).astype(_np_dtype(dtype) or _np.int64))


def randperm(n, generator=None):
    return Tensor._buat(_rng[0].permutation(int(n)).astype(_np.int64))


def arange(start, end=None, step=1, dtype=None, requires_grad=False):
    if end is None:
        start, end = 0, start
    a = _np.arange(start, end, step)
    if dtype is not None:
        a = a.astype(_np_dtype(dtype))
    elif a.dtype.kind == "f":
        a = a.astype(_np.float32)
    else:
        a = a.astype(_np.int64)
    return Tensor._buat(a, requires_grad)


def linspace(start, end, steps, dtype=None):
    return Tensor._buat(_np.linspace(start, end, int(steps)).astype(_np_dtype(dtype) or _np.float32))


def eye(n, m=None, dtype=None):
    return Tensor._buat(_np.eye(n, m).astype(_np_dtype(dtype) or _np.float32))


def matmul(x, y):
    x = x if isinstance(x, Tensor) else _ke_tensor(x)
    y = y if isinstance(y, Tensor) else _ke_tensor(y, x)
    a, b = x._a, y._a
    if a.dtype != b.dtype and a.dtype.kind == "f" and b.dtype.kind == "f":
        raise RuntimeError("expected m1 and m2 to have the same dtype, but got: " + x.dtype.nama + " != " + y.dtype.nama)
    try:
        h = _np.asarray(_np.matmul(a, b))
    except ValueError:
        raise RuntimeError("mat1 and mat2 shapes cannot be multiplied (" + "x".join(map(str, a.shape)) + " and " + "x".join(map(str, b.shape)) + ")") from None

    def mundur(g):
        a2 = a[None, :] if a.ndim == 1 else a
        b2 = b[:, None] if b.ndim == 1 else b
        g2 = g
        if a.ndim == 1:
            g2 = _np.expand_dims(g2, -2)
        if b.ndim == 1:
            g2 = _np.expand_dims(g2, -1)
        ga = _unbroadcast(_np.matmul(g2, _np.swapaxes(b2, -1, -2)), a2.shape).reshape(a.shape)
        gb = _unbroadcast(_np.matmul(_np.swapaxes(a2, -1, -2), g2), b2.shape).reshape(b.shape)
        return (ga, gb)
    return _tensor_hasil(h, (x, y), mundur, "MmBackward0")


mm = matmul


def dot(x, y):
    return matmul(x, y)


def _f_uner(nama):
    def f(t, *args, **kwargs):
        return getattr(t, nama)(*args, **kwargs)
    f.__name__ = nama
    return f


_FUNGSI_TORCH = {}
for _n in ["exp", "log", "sqrt", "abs", "sin", "cos", "tanh", "sigmoid", "relu", "sum", "mean", "std", "var",
           "argmax", "argmin", "reshape", "flatten", "squeeze", "unsqueeze", "transpose", "permute", "clamp", "clip",
           "square", "round", "floor", "unique", "isnan", "argsort", "t", "numel", "max", "min", "norm", "masked_fill",
           "bincount", "all", "any", "nonzero", "neg"]:
    _FUNGSI_TORCH[_n] = _f_uner(_n)


def softmax(t, dim):
    geser = t - Tensor._buat(t._a.max(axis=dim, keepdims=True), False)
    e = geser.exp()
    return e / e.sum(dim=dim, keepdim=True)


def log_softmax(t, dim):
    geser = t - Tensor._buat(t._a.max(axis=dim, keepdims=True), False)
    return geser - geser.exp().sum(dim=dim, keepdim=True).log()


def maximum(x, y):
    a, b = x._a, y._a
    h = _np.maximum(a, b)

    def mundur(g):
        m = a >= b
        return (g * m, g * ~m)
    return _tensor_hasil(h, (x, y), mundur, "MaximumBackward0")


def minimum(x, y):
    a, b = x._a, y._a
    h = _np.minimum(a, b)

    def mundur(g):
        m = a <= b
        return (g * m, g * ~m)
    return _tensor_hasil(h, (x, y), mundur, "MinimumBackward0")


def where(kondisi, x, y):
    c = kondisi._a if isinstance(kondisi, Tensor) else _np.asarray(kondisi)
    tx = x if isinstance(x, Tensor) else _ke_tensor(x, y if isinstance(y, Tensor) else None)
    ty = y if isinstance(y, Tensor) else _ke_tensor(y, tx)
    h = _np.where(c, tx._a, ty._a)

    def mundur(g):
        return (_np.where(c, g, 0), _np.where(c, 0, g))
    return _tensor_hasil(h, (tx, ty), mundur, "WhereBackward0")


def cat(tensors, dim=0):
    tensors = list(tensors)
    arr = [t._a for t in tensors]
    h = _np.concatenate(arr, axis=dim)
    batas = _np.cumsum([a.shape[dim] for a in arr])[:-1]

    def mundur(g):
        return tuple(_np.split(g, batas, axis=dim))
    return _tensor_hasil(h, tuple(tensors), mundur, "CatBackward0")


concat = cat


def stack(tensors, dim=0):
    tensors = list(tensors)
    h = _np.stack([t._a for t in tensors], axis=dim)

    def mundur(g):
        return tuple(_np.take(g, i, axis=dim) for i in range(len(tensors)))
    return _tensor_hasil(h, tuple(tensors), mundur, "StackBackward0")


def split(t, ukuran, dim=0):
    n = t._a.shape[dim]
    if isinstance(ukuran, int):
        batas = list(range(ukuran, n, ukuran))
    else:
        batas = list(_np.cumsum(ukuran)[:-1])
    hasil, awal = [], 0
    for b in batas + [n]:
        idx = [slice(None)] * t._a.ndim
        idx[dim] = slice(awal, b)
        hasil.append(t[tuple(idx)])
        awal = b
    return tuple(hasil)


def allclose(a, b, rtol=1e-05, atol=1e-08):
    return bool(_np.allclose(_lepas(a), _lepas(b), rtol=rtol, atol=atol))


def isclose(a, b, rtol=1e-05, atol=1e-08):
    return Tensor._buat(_np.isclose(_lepas(a), _lepas(b), rtol=rtol, atol=atol))


def equal(a, b):
    return bool(a._a.shape == b._a.shape and _np.array_equal(a._a, b._a))


def is_tensor(x):
    return isinstance(x, Tensor)


def get_default_dtype():
    return float32


def save(obj, f):
    raise RuntimeError("torch.save tidak tersedia di runner browser (tidak ada file system permanen).")


def load(f, **kwargs):
    raise RuntimeError("torch.load tidak tersedia di runner browser.")


cuda = _types.ModuleType("torch.cuda")
cuda.is_available = lambda: False
cuda.device_count = lambda: 0
cuda.manual_seed = lambda s: None
cuda.manual_seed_all = lambda s: None
backends = _types.ModuleType("torch.backends")
backends.mps = _types.SimpleNamespace(is_available=lambda: False)

nn = _types.ModuleType("torch.nn")
F = _types.ModuleType("torch.nn.functional")
init = _types.ModuleType("torch.nn.init")
optim = _types.ModuleType("torch.optim")
utils = _types.ModuleType("torch.utils")
data_mod = _types.ModuleType("torch.utils.data")


class Parameter(Tensor):
    def __new__(cls, data=None, requires_grad=True):
        t = object.__new__(cls)
        t._a = data._a if isinstance(data, Tensor) else _jadi_array(data)
        t.requires_grad = bool(requires_grad)
        t.grad = None
        t._induk = ()
        t._mundur = None
        t.grad_fn = None
        t._nama = None
        return t

    def __init__(self, data=None, requires_grad=True):
        pass

    def __repr__(self):
        return "Parameter containing:\n" + Tensor.__repr__(self)


class Module:
    def __init__(self):
        object.__setattr__(self, "_parameters", {})
        object.__setattr__(self, "_modules", {})
        object.__setattr__(self, "_buffers", {})
        object.__setattr__(self, "training", True)

    def __setattr__(self, nama, nilai):
        if "_parameters" not in self.__dict__:
            if isinstance(nilai, (Parameter, Module)):
                raise AttributeError("cannot assign parameters/modules before Module.__init__() call (panggil super().__init__() dulu)")
            object.__setattr__(self, nama, nilai)
            return
        self._parameters.pop(nama, None)
        self._modules.pop(nama, None)
        if isinstance(nilai, Parameter):
            self._parameters[nama] = nilai
        elif isinstance(nilai, Module):
            self._modules[nama] = nilai
        object.__setattr__(self, nama, nilai)

    def register_buffer(self, nama, t):
        self._buffers[nama] = t
        object.__setattr__(self, nama, t)

    def register_parameter(self, nama, p):
        self.__setattr__(nama, p)

    def add_module(self, nama, m):
        self.__setattr__(nama, m)

    def forward(self, *args, **kwargs):
        raise NotImplementedError("Module [" + type(self).__name__ + "] is missing the required \"forward\" function")

    def __call__(self, *args, **kwargs):
        return self.forward(*args, **kwargs)

    def named_parameters(self, prefix="", recurse=True):
        dilihat = set()
        for nama, p in self._parameters.items():
            if id(p) not in dilihat:
                dilihat.add(id(p))
                yield (prefix + nama, p)
        if recurse:
            for nm, m in self._modules.items():
                for n2, p in m.named_parameters(prefix + nm + "."):
                    if id(p) not in dilihat:
                        dilihat.add(id(p))
                        yield (n2, p)

    def parameters(self, recurse=True):
        for _, p in self.named_parameters(recurse=recurse):
            yield p

    def children(self):
        return iter(self._modules.values())

    def named_children(self):
        return iter(self._modules.items())

    def modules(self):
        yield self
        for m in self._modules.values():
            yield from m.modules()

    def train(self, mode=True):
        object.__setattr__(self, "training", bool(mode))
        for m in self._modules.values():
            m.train(mode)
        return self

    def eval(self):
        return self.train(False)

    def zero_grad(self, set_to_none=True):
        for p in self.parameters():
            p.grad = None

    def requires_grad_(self, mode=True):
        for p in self.parameters():
            p.requires_grad = mode
        return self

    def to(self, *args, **kwargs):
        return self

    def cpu(self):
        return self

    def cuda(self):
        return self

    def double(self):
        for p in self.parameters():
            p._a = p._a.astype(_np.float64)
        return self

    def float(self):
        for p in self.parameters():
            p._a = p._a.astype(_np.float32)
        return self

    def apply(self, fn):
        for m in self._modules.values():
            m.apply(fn)
        fn(self)
        return self

    def state_dict(self):
        hasil = {}
        for nama, p in self.named_parameters():
            hasil[nama] = Tensor._buat(p._a.copy(), False)
        return hasil

    def load_state_dict(self, sd, strict=True):
        punya = dict(self.named_parameters())
        hilang = [k for k in punya if k not in sd]
        lebih = [k for k in sd if k not in punya]
        if strict and (hilang or lebih):
            raise RuntimeError("Error(s) in loading state_dict: missing " + str(hilang) + ", unexpected " + str(lebih))
        for k, v in sd.items():
            if k in punya:
                punya[k]._a = _np.array(v._a if isinstance(v, Tensor) else v, dtype=punya[k]._a.dtype)
        return _types.SimpleNamespace(missing_keys=hilang, unexpected_keys=lebih)

    def extra_repr(self):
        return ""

    def __repr__(self):
        if not self._modules:
            return type(self).__name__ + "(" + self.extra_repr() + ")"
        baris = [type(self).__name__ + "("]
        for nama, m in self._modules.items():
            isi = repr(m).replace("\n", "\n  ")
            baris.append("  (" + nama + "): " + isi)
        baris.append(")")
        return "\n".join(baris)


class Linear(Module):
    def __init__(self, in_features, out_features, bias=True, device=None, dtype=None):
        super().__init__()
        self.in_features = in_features
        self.out_features = out_features
        batas = 1.0 / _math.sqrt(in_features) if in_features > 0 else 0.0
        self.weight = Parameter(Tensor._buat(_rng[0].uniform(-batas, batas, (out_features, in_features)).astype(_np.float32)))
        if bias:
            self.bias = Parameter(Tensor._buat(_rng[0].uniform(-batas, batas, (out_features,)).astype(_np.float32)))
        else:
            self.bias = None

    def forward(self, x):
        if x.shape[-1] != self.in_features:
            raise RuntimeError("mat1 and mat2 shapes cannot be multiplied (" + "x".join(map(str, x.shape)) + " and " + str(self.in_features) + "x" + str(self.out_features) + ")")
        y = matmul(x, self.weight.t())
        if self.bias is not None:
            y = y + self.bias
        return y

    def extra_repr(self):
        return "in_features=" + str(self.in_features) + ", out_features=" + str(self.out_features) + ", bias=" + str(self.bias is not None)


class _Aktivasi(Module):
    fungsi = None

    def forward(self, x):
        return type(self).fungsi(x)


class ReLU(_Aktivasi):
    fungsi = staticmethod(lambda x: x.relu())

    def __init__(self, inplace=False):
        super().__init__()


class Sigmoid(_Aktivasi):
    fungsi = staticmethod(lambda x: x.sigmoid())


class Tanh(_Aktivasi):
    fungsi = staticmethod(lambda x: x.tanh())


class Identity(Module):
    def __init__(self, *args, **kwargs):
        super().__init__()

    def forward(self, x):
        return x


class LeakyReLU(Module):
    def __init__(self, negative_slope=0.01, inplace=False):
        super().__init__()
        self.negative_slope = negative_slope

    def forward(self, x):
        return where(x > 0, x, x * self.negative_slope)

    def extra_repr(self):
        return "negative_slope=" + str(self.negative_slope)


class Softmax(Module):
    def __init__(self, dim=None):
        super().__init__()
        self.dim = dim

    def forward(self, x):
        return softmax(x, self.dim if self.dim is not None else -1)

    def extra_repr(self):
        return "dim=" + str(self.dim)


class Flatten(Module):
    def __init__(self, start_dim=1, end_dim=-1):
        super().__init__()
        self.start_dim = start_dim
        self.end_dim = end_dim

    def forward(self, x):
        return x.flatten(self.start_dim, self.end_dim)

    def extra_repr(self):
        return "start_dim=" + str(self.start_dim) + ", end_dim=" + str(self.end_dim)


class Dropout(Module):
    def __init__(self, p=0.5, inplace=False):
        super().__init__()
        if p < 0 or p > 1:
            raise ValueError("dropout probability has to be between 0 and 1, but got " + str(p))
        self.p = p

    def forward(self, x):
        if not self.training or self.p == 0:
            return x
        if self.p == 1:
            return x * 0
        mask = (_rng[0].random(x._a.shape) >= self.p).astype(x._a.dtype) / (1 - self.p)
        return x * Tensor._buat(mask)

    def extra_repr(self):
        return "p=" + str(self.p) + ", inplace=False"


class BatchNorm1d(Module):
    def __init__(self, num_features, eps=1e-5, momentum=0.1):
        super().__init__()
        self.num_features = num_features
        self.eps = eps
        self.momentum = momentum
        self.weight = Parameter(ones(num_features))
        self.bias = Parameter(zeros(num_features))
        self.register_buffer("running_mean", zeros(num_features))
        self.register_buffer("running_var", ones(num_features))

    def forward(self, x):
        if self.training:
            rata = x.mean(dim=0)
            var = x.var(dim=0, unbiased=False)
            n = x.shape[0]
            m = self.momentum
            self.running_mean._a[...] = (1 - m) * self.running_mean._a + m * rata._a
            self.running_var._a[...] = (1 - m) * self.running_var._a + m * var._a * n / max(n - 1, 1)
        else:
            rata = self.running_mean
            var = self.running_var
        return (x - rata) / (var + self.eps).sqrt() * self.weight + self.bias

    def extra_repr(self):
        return str(self.num_features) + ", eps=" + str(self.eps) + ", momentum=" + str(self.momentum)


class Sequential(Module):
    def __init__(self, *mods):
        super().__init__()
        if len(mods) == 1 and isinstance(mods[0], dict):
            for k, m in mods[0].items():
                self.add_module(k, m)
        else:
            for i, m in enumerate(mods):
                self.add_module(str(i), m)

    def forward(self, x):
        for m in self._modules.values():
            x = m(x)
        return x

    def __getitem__(self, i):
        daftar = list(self._modules.values())
        if isinstance(i, slice):
            return Sequential(*daftar[i])
        return daftar[i]

    def __len__(self):
        return len(self._modules)

    def __iter__(self):
        return iter(self._modules.values())

    def append(self, m):
        self.add_module(str(len(self._modules)), m)
        return self


class ModuleList(Module):
    def __init__(self, mods=None):
        super().__init__()
        for m in mods or []:
            self.append(m)

    def append(self, m):
        self.add_module(str(len(self._modules)), m)
        return self

    def __getitem__(self, i):
        return list(self._modules.values())[i]

    def __len__(self):
        return len(self._modules)

    def __iter__(self):
        return iter(self._modules.values())


def _reduksi(t, reduction):
    if reduction == "mean":
        return t.mean()
    if reduction == "sum":
        return t.sum()
    return t


def _cek_bentuk(pred, target, nama):
    if tuple(pred.shape) != tuple(target.shape):
        import warnings
        warnings.warn(nama + ": target size (" + str(target.shape) + ") berbeda dengan input size (" + str(pred.shape) + "). Hasil bisa salah karena broadcasting.")


def mse_loss(pred, target, reduction="mean"):
    _cek_bentuk(pred, target, "mse_loss")
    d = pred - target
    return _reduksi(d * d, reduction)


def l1_loss(pred, target, reduction="mean"):
    return _reduksi((pred - target).abs(), reduction)


def binary_cross_entropy(prob, target, reduction="mean"):
    p = prob.clamp(1e-7, 1 - 1e-7)
    return _reduksi(-(target * p.log() + (1 - target) * (1 - p).log()), reduction)


def binary_cross_entropy_with_logits(logit, target, reduction="mean", pos_weight=None):
    pos = logit.relu()
    neg = (-logit).relu()
    log1p = ((-logit.abs()).exp() + 1).log()
    rugi = pos - logit * target + log1p
    if pos_weight is not None:
        bobot = 1 + (pos_weight - 1) * target
        rugi = (1 - target) * logit + bobot * (log1p + neg)
    return _reduksi(rugi, reduction)


def nll_loss(logp, target, reduction="mean", weight=None):
    idx = target._a.astype(_np.int64)
    if idx.ndim != 1 or logp.ndim != 2:
        raise RuntimeError("nll_loss: input harus (N, C) dan target (N,) berisi indeks kelas")
    if idx.size and (idx.min() < 0 or idx.max() >= logp.shape[1]):
        raise IndexError("Target " + str(int(idx.max())) + " is out of bounds.")
    terpilih = logp[(Tensor._buat(_np.arange(len(idx))), Tensor._buat(idx))]
    if weight is not None:
        w = weight[Tensor._buat(idx)]
        if reduction == "mean":
            return -(terpilih * w).sum() / w.sum()
        return _reduksi(-(terpilih * w), reduction)
    return _reduksi(-terpilih, reduction)


def cross_entropy(logit, target, reduction="mean", weight=None, label_smoothing=0.0):
    if target._a.dtype.kind == "f":
        return _reduksi(-(target * log_softmax(logit, 1)).sum(dim=1), reduction)
    return nll_loss(log_softmax(logit, 1), target, reduction=reduction, weight=weight)


def dropout(x, p=0.5, training=True):
    m = Dropout(p)
    m.training = training
    return m(x)


def linear(x, w, b=None):
    y = matmul(x, w.t())
    return y + b if b is not None else y


def leaky_relu(x, negative_slope=0.01):
    return where(x > 0, x, x * negative_slope)


def one_hot(t, num_classes=-1):
    a = t._a.astype(_np.int64)
    k = int(a.max()) + 1 if num_classes < 0 else num_classes
    return Tensor._buat(_np.eye(k, dtype=_np.int64)[a])


class _Loss(Module):
    def __init__(self, reduction="mean", **kwargs):
        super().__init__()
        self.reduction = reduction
        self.kw = kwargs


class MSELoss(_Loss):
    def forward(self, pred, target):
        return mse_loss(pred, target, self.reduction)


class L1Loss(_Loss):
    def forward(self, pred, target):
        return l1_loss(pred, target, self.reduction)


class BCELoss(_Loss):
    def forward(self, pred, target):
        return binary_cross_entropy(pred, target, self.reduction)


class BCEWithLogitsLoss(_Loss):
    def __init__(self, reduction="mean", pos_weight=None):
        super().__init__(reduction)
        self.pos_weight = pos_weight

    def forward(self, pred, target):
        return binary_cross_entropy_with_logits(pred, target, self.reduction, self.pos_weight)


class CrossEntropyLoss(_Loss):
    def __init__(self, weight=None, reduction="mean", label_smoothing=0.0):
        super().__init__(reduction)
        self.weight = weight

    def forward(self, pred, target):
        return cross_entropy(pred, target, self.reduction, self.weight)


class NLLLoss(_Loss):
    def forward(self, pred, target):
        return nll_loss(pred, target, self.reduction)


def _init_isi(f):
    def isi(t, *args, **kwargs):
        t._a[...] = f(t._a.shape, *args, **kwargs)
        return t
    return isi


def _fan(shape):
    fan_in = shape[1] if len(shape) > 1 else shape[0]
    fan_out = shape[0]
    return fan_in, fan_out


init.zeros_ = _init_isi(lambda s: _np.zeros(s))
init.ones_ = _init_isi(lambda s: _np.ones(s))
init.constant_ = _init_isi(lambda s, v: _np.full(s, v))
init.normal_ = _init_isi(lambda s, mean=0.0, std=1.0: _rng[0].normal(mean, std, s))
init.uniform_ = _init_isi(lambda s, a=0.0, b=1.0: _rng[0].uniform(a, b, s))
init.xavier_uniform_ = _init_isi(lambda s, gain=1.0: _rng[0].uniform(-1, 1, s) * gain * _math.sqrt(6.0 / sum(_fan(s))))
init.xavier_normal_ = _init_isi(lambda s, gain=1.0: _rng[0].normal(0, gain * _math.sqrt(2.0 / sum(_fan(s))), s))
init.kaiming_uniform_ = _init_isi(lambda s, a=0, mode="fan_in", nonlinearity="relu": _rng[0].uniform(-1, 1, s) * _math.sqrt(6.0 / _fan(s)[0]))
init.kaiming_normal_ = _init_isi(lambda s, a=0, mode="fan_in", nonlinearity="relu": _rng[0].normal(0, _math.sqrt(2.0 / _fan(s)[0]), s))

for _n, _v in [("Module", Module), ("Parameter", Parameter), ("Linear", Linear), ("ReLU", ReLU), ("Sigmoid", Sigmoid),
               ("Tanh", Tanh), ("Identity", Identity), ("LeakyReLU", LeakyReLU), ("Softmax", Softmax),
               ("Flatten", Flatten), ("Dropout", Dropout), ("BatchNorm1d", BatchNorm1d), ("Sequential", Sequential),
               ("ModuleList", ModuleList), ("MSELoss", MSELoss), ("L1Loss", L1Loss), ("BCELoss", BCELoss),
               ("BCEWithLogitsLoss", BCEWithLogitsLoss), ("CrossEntropyLoss", CrossEntropyLoss), ("NLLLoss", NLLLoss),
               ("functional", F), ("init", init)]:
    setattr(nn, _n, _v)
for _n, _v in [("relu", lambda x, inplace=False: x.relu()), ("sigmoid", lambda x: x.sigmoid()), ("tanh", lambda x: x.tanh()),
               ("softmax", lambda x, dim=-1: softmax(x, dim)), ("log_softmax", lambda x, dim=-1: log_softmax(x, dim)),
               ("mse_loss", mse_loss), ("l1_loss", l1_loss), ("binary_cross_entropy", binary_cross_entropy),
               ("binary_cross_entropy_with_logits", binary_cross_entropy_with_logits), ("nll_loss", nll_loss),
               ("cross_entropy", cross_entropy), ("dropout", dropout), ("linear", linear), ("leaky_relu", leaky_relu),
               ("one_hot", one_hot)]:
    setattr(F, _n, _v)


class Optimizer:
    def __init__(self, params, defaults):
        params = list(params)
        if not params:
            raise ValueError("optimizer got an empty parameter list")
        if isinstance(params[0], dict):
            grup = params
        else:
            grup = [{"params": params}]
        self.defaults = defaults
        self.param_groups = []
        for g in grup:
            baru = dict(defaults)
            baru.update(g)
            baru["params"] = list(g["params"])
            self.param_groups.append(baru)
        self.state = {}

    def zero_grad(self, set_to_none=True):
        for g in self.param_groups:
            for p in g["params"]:
                if set_to_none:
                    p.grad = None
                elif p.grad is not None:
                    p.grad._a[...] = 0

    def __repr__(self):
        g = {k: v for k, v in self.param_groups[0].items() if k != "params"}
        return type(self).__name__ + " (" + ", ".join(k + ": " + str(v) for k, v in g.items()) + ")"


class SGD(Optimizer):
    def __init__(self, params, lr=1e-3, momentum=0.0, weight_decay=0.0, nesterov=False):
        if lr < 0:
            raise ValueError("Invalid learning rate: " + str(lr))
        super().__init__(params, {"lr": lr, "momentum": momentum, "weight_decay": weight_decay, "nesterov": nesterov})

    def step(self, closure=None):
        for g in self.param_groups:
            for p in g["params"]:
                if p.grad is None:
                    continue
                d = p.grad._a
                if g["weight_decay"]:
                    d = d + g["weight_decay"] * p._a
                if g["momentum"]:
                    st = self.state.setdefault(id(p), {})
                    buf = st.get("momentum_buffer")
                    buf = d.copy() if buf is None else g["momentum"] * buf + d
                    st["momentum_buffer"] = buf
                    d = d + g["momentum"] * buf if g["nesterov"] else buf
                p._a -= (g["lr"] * d).astype(p._a.dtype)


class Adam(Optimizer):
    def __init__(self, params, lr=1e-3, betas=(0.9, 0.999), eps=1e-8, weight_decay=0.0):
        super().__init__(params, {"lr": lr, "betas": betas, "eps": eps, "weight_decay": weight_decay})

    def step(self, closure=None):
        for g in self.param_groups:
            b1, b2 = g["betas"]
            for p in g["params"]:
                if p.grad is None:
                    continue
                d = p.grad._a
                if g["weight_decay"]:
                    d = d + g["weight_decay"] * p._a
                st = self.state.setdefault(id(p), {"step": 0, "m": _np.zeros_like(p._a), "v": _np.zeros_like(p._a)})
                st["step"] += 1
                st["m"] = b1 * st["m"] + (1 - b1) * d
                st["v"] = b2 * st["v"] + (1 - b2) * d * d
                mh = st["m"] / (1 - b1 ** st["step"])
                vh = st["v"] / (1 - b2 ** st["step"])
                p._a -= (g["lr"] * mh / (_np.sqrt(vh) + g["eps"])).astype(p._a.dtype)


optim.Optimizer = Optimizer
optim.SGD = SGD
optim.Adam = Adam


class Dataset:
    def __getitem__(self, i):
        raise NotImplementedError

    def __add__(self, lain):
        raise NotImplementedError


class TensorDataset(Dataset):
    def __init__(self, *tensors):
        n = tensors[0].shape[0]
        if any(t.shape[0] != n for t in tensors):
            raise ValueError("Size mismatch between tensors")
        self.tensors = tensors

    def __getitem__(self, i):
        return tuple(t[i] for t in self.tensors)

    def __len__(self):
        return self.tensors[0].shape[0]


class Subset(Dataset):
    def __init__(self, dataset, indices):
        self.dataset = dataset
        self.indices = list(indices)

    def __getitem__(self, i):
        return self.dataset[self.indices[i]]

    def __len__(self):
        return len(self.indices)


def random_split(dataset, lengths, generator=None):
    n = len(dataset)
    if all(isinstance(x, float) for x in lengths) and abs(sum(lengths) - 1) < 1e-6:
        ukuran = [int(_math.floor(n * f)) for f in lengths]
        for i in range(n - sum(ukuran)):
            ukuran[i % len(ukuran)] += 1
        lengths = ukuran
    if sum(lengths) != n:
        raise ValueError("Sum of input lengths does not equal the length of the input dataset!")
    rng = generator._rng if generator is not None else _rng[0]
    perm = rng.permutation(n).tolist()
    hasil, awal = [], 0
    for k in lengths:
        hasil.append(Subset(dataset, perm[awal:awal + k]))
        awal += k
    return hasil


class Generator:
    def __init__(self, device=None):
        self._rng = _np.random.default_rng()

    def manual_seed(self, s):
        self._rng = _np.random.default_rng(int(s))
        return self


def _satukan(batch):
    contoh = batch[0]
    if isinstance(contoh, Tensor):
        return stack(batch)
    if isinstance(contoh, (tuple, list)):
        return [_satukan([b[i] for b in batch]) for i in range(len(contoh))]
    if isinstance(contoh, dict):
        return {k: _satukan([b[k] for b in batch]) for k in contoh}
    if isinstance(contoh, (int, float, _np.number, _np.ndarray)):
        return tensor(_np.asarray(batch))
    return batch


class DataLoader:
    def __init__(self, dataset, batch_size=1, shuffle=False, drop_last=False, collate_fn=None,
                 num_workers=0, generator=None, pin_memory=False):
        self.dataset = dataset
        self.batch_size = batch_size
        self.shuffle = shuffle
        self.drop_last = drop_last
        self.collate_fn = collate_fn or _satukan
        self.generator = generator

    def __iter__(self):
        n = len(self.dataset)
        if self.shuffle:
            rng = self.generator._rng if self.generator is not None else _rng[0]
            idx = rng.permutation(n).tolist()
        else:
            idx = list(range(n))
        for awal in range(0, n, self.batch_size):
            bagian = idx[awal:awal + self.batch_size]
            if self.drop_last and len(bagian) < self.batch_size:
                break
            if isinstance(self.dataset, TensorDataset):
                k = Tensor._buat(_np.asarray(bagian, dtype=_np.int64))
                yield [t[k] for t in self.dataset.tensors]
            else:
                yield self.collate_fn([self.dataset[i] for i in bagian])

    def __len__(self):
        n = len(self.dataset)
        if self.drop_last:
            return n // self.batch_size
        return (n + self.batch_size - 1) // self.batch_size


for _n, _v in [("Dataset", Dataset), ("TensorDataset", TensorDataset), ("Subset", Subset),
               ("random_split", random_split), ("DataLoader", DataLoader)]:
    setattr(data_mod, _n, _v)
utils.data = data_mod

_ekspor = dict(globals())
for _k, _v in _ekspor.items():
    if _k.startswith("_") or _k in ("torch",):
        continue
    if isinstance(_v, _types.ModuleType) and _k not in ("nn", "optim", "utils", "cuda", "backends"):
        continue
    setattr(torch, _k, _v)
for _k, _v in _FUNGSI_TORCH.items():
    setattr(torch, _k, _v)
torch.bool = bool_
torch.float = float32
torch.double = float64
torch.long = int64
torch.int = int32
torch.half = float16
torch.Generator = Generator
torch.nn = nn
torch.optim = optim
torch.utils = utils
torch.cuda = cuda
torch.backends = backends
torch.Tensor = Tensor
torch.FloatTensor = lambda *a: tensor(a[0] if a else [], dtype=float32)
torch.LongTensor = lambda *a: tensor(a[0] if a else [], dtype=int64)
torch.F = None
del torch.F
for _nama, _mod in [("torch", torch), ("torch.nn", nn), ("torch.nn.functional", F), ("torch.nn.init", init),
                    ("torch.optim", optim), ("torch.utils", utils), ("torch.utils.data", data_mod),
                    ("torch.cuda", cuda), ("torch.backends", backends)]:
    _sys.modules[_nama] = _mod
`;

let pyodide = null;
let loading = null;
let torchSiap = false;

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
  const butuhTorch = !!(pkgs && pkgs.includes('torch'));
  const paket = (pkgs || []).filter(p => p !== 'torch');
  if (butuhTorch && !paket.includes('numpy')) paket.push('numpy');
  if (paket.length) await pyodide.loadPackage(paket);
  if (butuhTorch && !torchSiap) {
    pyodide.globals.set('_tempa_torch_src', TORCH_MINI);
    pyodide.runPython('exec(_tempa_torch_src, {"__name__": "torch_mini"})\ndel _tempa_torch_src');
    torchSiap = true;
  }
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
