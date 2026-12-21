"""Verifikasi Modul Belajar Python dengan HARNESS asli py-worker: ref lulus semua tes & nol lint, starter tidak lulus,
dan (format materi + 5 task) ref/starter hanya memakai konsep yang sudah diajarkan."""
import ast, builtins, json, sys, time
src = open('public/runner/py-worker.js').read()
harness = src.split('const HARNESS = String.raw`', 1)[1].split('`;', 1)[0]
ns = {}
exec(harness, ns)
TORCH_MINI = src.split('const TORCH_MINI = String.raw`', 1)[1].split('`;', 1)[0]
TORCH_ASLI = '--torch-asli' in sys.argv
if TORCH_ASLI:
    sys.argv.remove('--torch-asli')
elif TORCH_MINI.strip():
    exec(TORCH_MINI, {'__name__': 'torch_mini'})
K = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/modul.json'))
saring = sys.argv[2] if len(sys.argv) > 2 else ''
BUILTIN = set(dir(builtins))
OP = {ast.Add: '+=', ast.Sub: '-=', ast.Mult: '*=', ast.Div: '/=', ast.FloorDiv: '//=', ast.Mod: '%=', ast.Pow: '**='}
PETA = {'listcomp': 'comprehension', 'dictcomp': 'comprehension', 'setcomp': 'comprehension', 'genexp': 'comprehension',
        'fstring': 'f"', 'genexp': 'generator expression', 'try': 'try:', 'ifexp': ' if ', 'slice': ':', 'dict{}': '{', 'list[]': '[', 'set{}': 'set', 'tuple': '(',
        '*args': '*', '[i]': '[', 'default': '=', 'augassign': 'augmented assignment'}
BIN = {ast.FloorDiv: '//', ast.Mod: '%', ast.Pow: '**', ast.MatMult: '@'}


def konsep(kode):
    try:
        tree = ast.parse(kode)
    except SyntaxError:
        return set()
    hasil, buatan = set(), set()
    for n in ast.walk(tree):
        if isinstance(n, (ast.FunctionDef, ast.ClassDef)):
            buatan.add(n.name)
            for b in ast.walk(n):
                if isinstance(b, ast.FunctionDef):
                    buatan.add(b.name)
    for n in ast.walk(tree):
        t = type(n)
        nama = {ast.FunctionDef: 'def', ast.Return: 'return', ast.For: 'for', ast.While: 'while', ast.Break: 'break',
                ast.Continue: 'continue', ast.ClassDef: 'class', ast.Try: 'try', ast.Raise: 'raise', ast.With: 'with',
                ast.Lambda: 'lambda', ast.ListComp: 'listcomp', ast.DictComp: 'dictcomp', ast.SetComp: 'setcomp',
                ast.GeneratorExp: 'genexp', ast.JoinedStr: 'fstring', ast.Assert: 'assert', ast.Global: 'global',
                ast.Yield: 'yield', ast.Slice: 'slice', ast.Dict: 'dict{}', ast.List: 'list[]', ast.Set: 'set{}',
                ast.Tuple: 'tuple', ast.IfExp: 'ifexp', ast.Match: 'match', ast.Starred: '*args'}.get(t)
        if nama:
            hasil.add(nama)
        if isinstance(n, ast.If):
            hasil.add('if')
            if n.orelse:
                hasil.add('elif' if len(n.orelse) == 1 and isinstance(n.orelse[0], ast.If) else 'else')
        elif isinstance(n, (ast.Import, ast.ImportFrom)):
            hasil.add('import')
            for a in getattr(n, 'names', []):
                hasil.add('import ' + (n.module if isinstance(n, ast.ImportFrom) and n.module else a.name).split('.')[0])
        elif isinstance(n, ast.AugAssign):
            hasil.add(OP.get(type(n.op), 'augassign'))
        elif isinstance(n, ast.BinOp) and type(n.op) in BIN:
            hasil.add(BIN[type(n.op)])
        elif isinstance(n, ast.BoolOp):
            hasil.add('and' if isinstance(n.op, ast.And) else 'or')
        elif isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.Not):
            hasil.add('not')
        elif isinstance(n, ast.Compare):
            for o in n.ops:
                if isinstance(o, (ast.In, ast.NotIn)):
                    hasil.add('in')
                if isinstance(o, (ast.Is, ast.IsNot)):
                    hasil.add('is')
        elif isinstance(n, ast.Subscript):
            hasil.add('[i]')
        elif isinstance(n, ast.Constant) and (n.value is None or isinstance(n.value, bool)):
            hasil.add(repr(n.value))
        elif isinstance(n, ast.Call):
            if isinstance(n.func, ast.Name) and n.func.id in BUILTIN and n.func.id not in buatan:
                hasil.add(n.func.id)
            elif isinstance(n.func, ast.Attribute) and n.func.attr not in buatan:
                hasil.add('.' + n.func.attr)
        elif isinstance(n, ast.arguments) and n.defaults:
            hasil.add('default')
    return hasil


gagal = 0
terpakai = set()
for c in K:
    if saring and saring not in c['id']:
        continue
    t0 = time.time()
    r = json.loads(ns['tempa_run'](c['ref'], c['tests'], json.dumps(c.get('forbid', []))))
    s = json.loads(ns['tempa_run'](c['starter'], c['tests'], json.dumps(c.get('forbid', []))))
    ok = not r['error'] and r['tests'] and all(t['ok'] for t in r['tests'])
    st = (not s['error']) and s['tests'] and all(t['ok'] for t in s['tests'])
    asing = []
    if '_diajarkan' in c:
        boleh = set(c['_diajarkan']) | terpakai
        teks = c.get('_materiTeks')
        asing = sorted(k for k in (konsep(c['ref']) | konsep(c['starter'])) - boleh
                       if not (teks and PETA.get(k, k.lstrip('.').replace('import ', '')).lower() in teks))
    if '_diajarkan' in c:
        terpakai |= konsep(c['ref'])
    bagus = ok and not r['lint'] and not st and not asing
    gagal += not bagus
    print('OK ' if bagus else 'XX ', c['id'], f"{sum(t['ok'] for t in r['tests'])}/{len(r['tests'])}", f"{time.time()-t0:.1f}s")
    if not ok:
        print('   ERR', r['error'], [(t['name'], t.get('msg')) for t in r['tests'] if not t['ok']][:3])
    if r['lint']:
        print('   LINT', r['lint'][:4])
    if st:
        print('   STARTER LULUS SEMUA')
    if asing:
        print('   KONSEP BELUM DIAJARKAN', asing)
print('GAGAL', gagal)
sys.exit(1 if gagal else 0)
