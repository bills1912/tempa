"""Bank soal ujian sertifikat: 30 pola x 6 varian. Jawaban diambil dari kode yang benar-benar dijalankan.
Jalankan untuk membuat ulang server/data/ujian.json; --cek hanya membandingkan."""
import contextlib, io, json, pathlib, random, sqlite3, sys
R = random.Random(2026)
a = lambda x, y: R.randint(x, y)
beda = lambda n, x, y: R.sample(range(x, y + 1), n)
IMP_PD, IMP_NP = 'import pandas as pd\n', 'import numpy as np\n'

def tabel(baris): return 'CREATE TABLE sales(city TEXT, qty INTEGER);INSERT INTO sales VALUES' + ','.join(f"('{c}',{'NULL' if q is None else q})" for c, q in baris) + ';'
def data(baris): return 'sales(city, qty)\n' + '\n'.join(f"{c}, {'NULL' if q is None else q}" for c, q in baris)
KOTA = ['Medan', 'Sibolga', 'Nias']

def D1(): x, y = a(17, 59), a(4, 9); return f'x = {x}\ny = {y}\nprint(x // y, x % y)'
def D2(): p, q, r = a(2, 6), a(2, 5), a(2, 3); return f'print({p} + {q} * {r} ** 2)'
def D3(): x, y = a(2, 9), a(2, 9); return f'a = "{x}"\nb = {y}\nprint(a * 3, int(a) + b)'
def D4(): x, y, z = beda(3, 1, 9); return f'a, b, c = {x}, {y}, {z}\na, b = b, a + c\nprint(a, b, c)'
def D5(): x = a(11, 99) + a(1, 9) / 10 + .06; return f'x = {x:.2f}\nprint(int(x), round(x, 1))'
def D6(): w = R.choice(['statistika', 'komputer', 'pelabuhan', 'perahu', 'gelombang', 'pemetaan']); i = a(1, 3); return f'w = "{w}"\nprint(w[{i}:{i + 3}], w[-1], len(w))'
def A1(): n, k = a(8, 15), a(2, 4); return f'total = 0\nfor i in range(1, {n}):\n    if i % {k} == 0:\n        continue\n    total += i\nprint(total)'
def A2(): x, y = a(20, 60), a(3, 7); return f'n = {x}\nstep = 0\nwhile n > {y}:\n    n = n // 2\n    step += 1\nprint(step, n)'
def A3(): x = a(2, 9); y = a(2, 9); return f'def f(x, y={y}):\n    x = x * 2\n    return x + y\n\nx = {x}\nprint(f(x), f(x, 1), x)'
def A4(): n = a(3, 12); return f'def f(n):\n    if n <= 1:\n        return 1\n    return n + f(n - 2)\n\nprint(f({n + 3}))'
def A5(): x = a(40, 95); return f's = {x}\nif s >= 60:\n    g = "C"\nelif s >= 80:\n    g = "A"\nelse:\n    g = "E"\nprint(g, s >= 80 or s < 50)'
def A6(): x, y = beda(2, 0, 9); return f'def f(items):\n    items.append({x})\n    items = [{y}]\n    return items\n\na = [1]\nb = f(a)\nprint(a, b)'
def K1(): v = beda(4, 1, 9); w = a(10, 40); return f'a = {v}\nb = a\nc = a[:]\nb.append({w})\nprint(sum(a), sum(c), len(a) - len(c))'
def K2(): v = [a(1, 5) for _ in range(6)]; return f'd = {{}}\nfor x in {v}:\n    d[x] = d.get(x, 0) + 1\nprint(max(d.values()), len(d))'
def K3(): v = beda(6, 1, 30); return f'v = {v}\nprint([x * 2 for x in v if x % 2 == 0])'
def K4(): v = beda(5, 1, 30); return f'v = {v}\nprint(sorted(v)[1:3], v[::-1][0])'
def K5(): x = set(beda(4, 1, 7)); y = set(beda(4, 1, 7)); return f'a = {x}\nb = {y}\nprint(len(a & b), len(a | b), len(a - b))'
def K6(): v = beda(3, 1, 9); w = beda(4, 10, 40); return f'x = {v}\ny = {w}\nprint(sum(a * b for a, b in zip(x, y)))'
def P1(): v = [a(1, 9) for _ in range(6)]; return IMP_NP + f'a = np.array({v})\nm = a.reshape(2, 3)\nprint(m.sum(axis=0).tolist())'
def P2(): v = beda(6, 1, 30); t = sorted(v)[2]; return IMP_NP + f'a = np.array({v})\na[a > {t}] = 0\nprint(int(a.sum()), int((a == 0).sum()))'
def P3(): v = [a(1, 9) for _ in range(4)]; return IMP_PD + f'df = pd.DataFrame({{"k": ["a", "b", "a", "b"], "v": {v}}})\nprint(df.groupby("k")["v"].sum().to_dict())'
def P4(): x, y, z = [2 * a(5, 20) for _ in range(3)]; return IMP_PD + f's = pd.Series([{x}, None, {y}, {z}])\nprint(s.count(), len(s), s.fillna(0).sum())'
def P5(): x, y = beda(2, 1, 9); return IMP_PD + f'a = pd.DataFrame({{"id": [1, 2, 2], "x": [{x}, {y}, 5]}})\nb = pd.DataFrame({{"id": [2, 2, 3], "y": [1, 4, 6]}})\nm = a.merge(b, on="id", how="{R.choice(["inner", "left"])}")\nprint(len(m), int(m["x"].sum()))'
def P6(): v = beda(5, 1, 40); return IMP_PD + f'df = pd.DataFrame({{"v": {v}}})\nd = df.sort_values("v")\nprint(d.index[0], d["v"].iloc[-1])'
def baris(n=6, kosong=0): b = [(KOTA[i % 3], 5 * a(1, 12)) for i in range(n)]; [b.__setitem__(i, (b[i][0], None)) for i in R.sample(range(n), kosong)]; return b
def Q1(): b = baris(); return b, f"SELECT SUM(qty) FROM sales\nWHERE city = '{R.choice(KOTA)}';"
def Q2(): b = baris(6, 2); return b, 'SELECT COUNT(*) - COUNT(qty)\nFROM sales;' if a(0, 1) else 'SELECT COUNT(qty) FROM sales;'
def Q3(): b = baris(); return b, 'SELECT city FROM sales\nGROUP BY city\nORDER BY SUM(qty) DESC, city\nLIMIT 1;'
def Q4(): b = baris(); return b, f'SELECT COUNT(*) FROM (\n  SELECT city FROM sales\n  GROUP BY city\n  HAVING SUM(qty) > {5 * a(9, 14)}\n);'
def Q5(): b = baris(); return b, 'SELECT qty FROM sales\nORDER BY qty DESC\nLIMIT 1 OFFSET 1;'
def Q6(): b = baris(5); return b, "SELECT COUNT(*)\nFROM sales a\nJOIN sales b ON a.city = b.city;" if a(0, 1) else "SELECT COUNT(*)\nFROM sales a\nJOIN sales b ON a.city = b.city\n  AND a.qty < b.qty;"

POLA = {'dasar': [D1, D2, D3, D4, D5, D6], 'alur': [A1, A2, A3, A4, A5, A6], 'koleksi': [K1, K2, K3, K4, K5, K6], 'data': [P1, P2, P3, P4, P5, P6], 'sql': [Q1, Q2, Q3, Q4, Q5, Q6]}
hasil = []
for topik, daftar in POLA.items():
    for f in daftar:
        ada = {}
        for _ in range(400):
            r = f()
            if topik == 'sql':
                b, kode = r; k = sqlite3.connect(':memory:'); k.executescript(tabel(b)); jawab = str(k.execute(kode).fetchone()[0]); tbl = data(b)
            else:
                kode, tbl = r, None; o = io.StringIO()
                with contextlib.redirect_stdout(o): exec(kode, {})
                jawab = o.getvalue().strip()
            assert '\n' not in jawab and jawab
            ada.setdefault((kode, tbl), jawab)
            if len(ada) == 6: break
        assert len(ada) == 6, f.__name__
        for i, ((kode, tbl), jawab) in enumerate(ada.items()):
            hasil.append(dict(id=f'{f.__name__}-{i + 1}', pola=f.__name__, topik=topik, kode=kode, **({'data': tbl} if tbl else {}), jawab=jawab))
        assert len(set(ada.values())) >= 2, (f.__name__, ada.values())
f = pathlib.Path(__file__).parent.parent / 'server/data/ujian.json'
teks = json.dumps(hasil, ensure_ascii=False, indent=0) + '\n'
if '--cek' in sys.argv: assert f.read_text() == teks, 'ujian.json tidak sama dengan sumbernya'
else: f.write_text(teks)
print(len(hasil), 'soal')
if '-v' in sys.argv:
    for h in hasil:
        if h['id'].endswith('-1'): print(h['id'], repr(h['kode'])[:110], '=>', h['jawab'])
