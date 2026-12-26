"""Bank soal ujian akhir Rust: 30 pola x 6 varian. Jawaban diambil dari program yang dikompilasi dan dijalankan rustc.
Jalankan untuk membuat ulang server/data/ujian-rust.json; --cek hanya membandingkan."""
import json, pathlib, random, subprocess, sys, tempfile
R = random.Random(2027)
a = lambda x, y: R.randint(x, y)
beda = lambda n, x, y: R.sample(range(x, y + 1), n)
KATA = ['perahu', 'gelombang', 'komputer', 'pelabuhan', 'statistik', 'jembatan', 'lautan', 'nelayan']
def main(isi, atas=''): return (atas + '\n\n' if atas else '') + 'fn main() {\n' + '\n'.join('    ' + b if b else '' for b in isi.split('\n')) + '\n}'

def D1(): x, y = a(17, 95), a(4, 9); return main(f'let x = {x};\nlet y = {y};\nprintln!("{{}} {{}}", x / y, x % y);')
def D2(): x, y = a(3, 9), a(2, 6); return main(f'let x = {x};\nlet x = x * {y};\n{{\n    let x = x + 1;\n    let _ = x;\n}}\nprintln!("{{x}}");')
def D3(): x, y = a(7, 29), a(2, 4); return main(f'let x = {x}_f64;\nlet n = {x} / {y};\nprintln!("{{:.1}} {{}}", x / {y}.0, n);')
def D4(): x = a(20, 95); return main(f'let s = {x};\nlet g = if s >= 80 {{ "A" }} else if s >= 60 {{ "B" }} else {{ "C" }};\nprintln!("{{}} {{}}", g, s >= 50 && s < 80);')
def D5(): x, y = a(2, 9), a(2, 9); return main(f'println!("{{}}", f({x}) + f({y}));', 'fn f(n: i32) -> i32 {\n    let k = n * 2;\n    k + 1\n}')
def D6(): x, y = a(250, 255), a(3, 9); return main(f'let a: u8 = {x};\nprintln!("{{}} {{:?}}", a.wrapping_add({y}), a.checked_add({y}));')
def A1(): n, k = a(8, 15), a(2, 4); return main(f'let mut total = 0;\nfor i in 1..{n} {{\n    if i % {k} == 0 {{\n        continue;\n    }}\n    total += i;\n}}\nprintln!("{{total}}");')
def A2(): x, y = a(20, 90), a(3, 7); return main(f'let mut n = {x};\nlet mut step = 0;\nwhile n > {y} {{\n    n /= 2;\n    step += 1;\n}}\nprintln!("{{step}} {{n}}");')
def A3(): x, y = a(3, 7), a(20, 60); return main(f'let mut n = 1;\nlet hasil = loop {{\n    n *= {x};\n    if n > {y} {{\n        break n - {y};\n    }}\n}};\nprintln!("{{hasil}} {{n}}");')
def A4(): x = a(1, 14); return main(f'let n = {x};\nlet t = match n {{\n    1..=3 => "satu",\n    4 | 6 | 8 => "dua",\n    x if x % 2 == 1 => "tiga",\n    _ => "lain",\n}};\nprintln!("{{t}}");')
def A5(): x, y, z = a(3, 6), a(3, 6), a(4, 9); return main(f'let mut n = 0;\n\'luar: for i in 1..={x} {{\n    for j in 1..={y} {{\n        if i * j == {z} {{\n            break \'luar;\n        }}\n        n += 1;\n    }}\n}}\nprintln!("{{n}}");')
def A6(): x, y = a(2, 5), a(12, 20); return main(f'let v: Vec<i32> = (1..={y}).rev().step_by({x}).collect();\nprintln!("{{}} {{}}", v.len(), v[1]);')
def M1(): v = beda(3, 1, 9); w = a(10, 40); return main(f'let a = vec!{v};\nlet mut b = a.clone();\nb.push({w});\nprintln!("{{}} {{}}", a.len(), b.iter().sum::<i32>());')
def M2(): x, y = beda(2, 2, 9); return main(f'let mut x = {x};\nlet y = x;\nubah(&mut x);\nprintln!("{{x}} {{y}}");', f'fn ubah(n: &mut i32) {{\n    *n += {y};\n}}')
def M3(): w = R.choice(KATA); i = a(2, 4); return main(f'let s = String::from("{w}");\nlet t = &s[..{i}];\nprintln!("{{}} {{}}", t, s.len() - t.len());')
def M4(): v = beda(4, 1, 20); return main(f'let mut v = vec!{v};\nlet lama = std::mem::replace(&mut v[1], 0);\nlet akhir = v.pop();\nprintln!("{{}} {{:?}} {{}}", lama, akhir, v.len());')
def M5(): n, k = a(2, 6), a(0, 1); return main(f'let a = Rc::new(5);\nlet b = Rc::clone(&a);\nlet mut v = vec![a.clone(); {n}];\nv.truncate({n - 1 - k});\nprintln!("{{}} {{}}", Rc::strong_count(&b), v.len());', 'use std::rc::Rc;')
def M6(): x, y = beda(2, 2, 9); return main(f'let mut n = {x};\nlet mut tambah = |k: i32| n += k;\ntambah({y});\ntambah(1);\nprintln!("{{n}}");')
def T1(): x, y, z = a(2, 9), a(2, 9), a(2, 4); return main(f'let mut p = Persegi {{ p: {x}, l: {y} }};\np.skala({z});\nprintln!("{{}}", p.luas());', 'struct Persegi {\n    p: u32,\n    l: u32,\n}\n\nimpl Persegi {\n    fn luas(&self) -> u32 {\n        self.p * self.l\n    }\n    fn skala(&mut self, k: u32) {\n        self.p *= k;\n    }\n}')
def T2(): x, y, z = a(2, 9), a(2, 9), a(2, 9); return main(f'let v = [Bentuk::Kotak({x}), Bentuk::Datar {{ p: {y}, l: {z} }}];\nlet n: i32 = v.iter().map(luas).sum();\nprintln!("{{n}}");', 'enum Bentuk {\n    Kotak(i32),\n    Datar { p: i32, l: i32 },\n}\n\nfn luas(b: &Bentuk) -> i32 {\n    match b {\n        Bentuk::Kotak(s) => s * s,\n        Bentuk::Datar { p, l } => p * l,\n    }\n}')
def T3(): x, y = a(2, 9), a(2, 9); return main(f'let a = Titik {{ x: {x}, y: {y} }};\nlet b = Titik {{ x: a.y, ..a }};\nprintln!("{{}} {{}}", b.x + b.y, a.x);', 'struct Titik {\n    x: i32,\n    y: i32,\n}')
def T4(): x, y = a(2, 9), a(2, 9); return main(f'println!("{{}} {{}}", Kapal({x}).nilai(), Perahu({y}).nilai());', 'trait Ukur {\n    fn dasar(&self) -> i32;\n    fn nilai(&self) -> i32 {\n        self.dasar() * 10\n    }\n}\n\nstruct Kapal(i32);\nstruct Perahu(i32);\n\nimpl Ukur for Kapal {\n    fn dasar(&self) -> i32 {\n        self.0 + 1\n    }\n}\n\nimpl Ukur for Perahu {\n    fn dasar(&self) -> i32 {\n        self.0\n    }\n    fn nilai(&self) -> i32 {\n        self.dasar() + 1\n    }\n}')
def T5(): v = beda(4, 1, 40); f = R.choice(['>', '<']); return main(f'println!("{{}} {{}}", pilih(&{v}), pilih(&[\'d\', \'k\', \'b\']));', f'fn pilih<T: PartialOrd + Copy>(v: &[T]) -> T {{\n    let mut m = v[0];\n    for &x in v {{\n        if x {f} m {{\n            m = x;\n        }}\n    }}\n    m\n}}')
def T6(): x, y = a(2, 9), a(1, 6); return main(f'let _a = Jejak({x});\nlet b = Jejak({y});\ndrop(b);\nprint!("akhir ");', 'struct Jejak(i32);\n\nimpl Drop for Jejak {\n    fn drop(&mut self) {\n        print!("{} ", self.0);\n    }\n}')
def K1(): v = beda(6, 1, 30); return main(f'let v = vec!{v};\nlet h: Vec<i32> = v.iter().filter(|x| *x % 2 == 0).map(|x| x * 2).collect();\nprintln!("{{h:?}}");')
def K2(): v = [a(1, 5) for _ in range(6)]; return main(f'let mut d: HashMap<i32, i32> = HashMap::new();\nfor x in {v} {{\n    *d.entry(x).or_insert(0) += 1;\n}}\nprintln!("{{}} {{}}", d.len(), d.values().max().unwrap());', 'use std::collections::HashMap;')
def K3(): v = beda(5, 1, 30); return main(f'let mut v = vec!{v};\nv.sort();\nv.swap(0, 4);\nprintln!("{{:?}}", &v[..3]);')
def K4(): v = beda(3, 1, 9); w = beda(4, 10, 40); return main(f'let x = {v};\nlet y = {w};\nlet n: i32 = x.iter().zip(y.iter()).map(|(a, b)| a * b).sum();\nprintln!("{{n}}");')
def K5(): x = beda(4, 1, 7); y = beda(4, 1, 7); return main(f'let a = BTreeSet::from({x});\nlet b = BTreeSet::from({y});\nlet c: Vec<_> = a.intersection(&b).collect();\nprintln!("{{:?}} {{}}", c, a.union(&b).count());', 'use std::collections::BTreeSet;')
def K6(): v = beda(5, 1, 9); s = a(1, 20); return main(f'let v = {v};\nlet n = v.iter().enumerate().fold({s}, |t, (i, x)| if i % 2 == 0 {{ t + x }} else {{ t - x }});\nprintln!("{{n}}");')
def G1(): v = R.choice(['12', '7', 'x4', '30', '-5', '4.5', '18']); k = a(2, 5); return main(f'let n = "{v}".parse::<i32>().map(|x| x * {k}).unwrap_or(-1);\nprintln!("{{n}}");')
def G2(): v = beda(4, 1, 20); i = a(1, 6); return main(f'let v = {v}.to_vec();\nmatch v.get({i}) {{\n    Some(x) if *x > 10 => println!("besar {{x}}"),\n    Some(x) => println!("kecil {{x}}"),\n    None => println!("kosong {{}}", v.len()),\n}}')
def G3(): x, y = a(10, 60), R.choice([0, 2, 3, 5]); return main(f'let h = hitung({x}, {y});\nprintln!("{{h:?}}");', 'fn bagi(a: i32, b: i32) -> Result<i32, String> {\n    if b == 0 {\n        return Err("nol".to_string());\n    }\n    Ok(a / b)\n}\n\nfn hitung(a: i32, b: i32) -> Result<i32, String> {\n    let x = bagi(a, b)?;\n    Ok(x + 1)\n}')
def G4(): x, y = a(1, 12), a(3, 9); return main(f'let a = Some({x}).filter(|n| n % 2 == 0);\nlet b = a.or(Some({y})).map(|n| n + 1);\nprintln!("{{a:?}} {{b:?}}");')
def G5(): v = [R.choice([str(a(1, 9)), str(a(1, 9)), 'x']) for _ in range(4)]; return main(f'let v = {json.dumps(v)};\nlet semua: Result<Vec<i32>, _> = v.iter().map(|s| s.parse::<i32>()).collect();\nlet baik = v.iter().filter_map(|s| s.parse::<i32>().ok()).sum::<i32>();\nprintln!("{{}} {{baik}}", semua.is_ok());')
def G6(): w = [R.choice(KATA) for _ in range(2)]; return main(f'println!("{{}} {{}}", panjang("{w[0]}", "{w[1]}"), "{w[0]}".len());', "fn panjang<'a>(a: &'a str, b: &'a str) -> &'a str {\n    if a.len() >= b.len() { a } else { b }\n}")

POLA = {'rs-dasar': [D1, D2, D3, D4, D5, D6], 'rs-alur': [A1, A2, A3, A4, A5, A6], 'rs-milik': [M1, M2, M3, M4, M5, M6], 'rs-tipe': [T1, T2, T3, T4, T5, T6], 'rs-koleksi': [K1, K2, K3, K4, K5, K6], 'rs-galat': [G1, G2, G3, G4, G5, G6]}
CALON = 14
calon = []
for topik, daftar in POLA.items():
    for f in daftar:
        ada = {}
        for _ in range(600):
            ada.setdefault(f())
            if len(ada) == CALON: break
        assert len(ada) >= 6, f.__name__
        calon += [(topik, f.__name__, k) for k in ada]
def modul(i, k): return f'mod p{i} {{\n' + k.replace('fn main()', 'pub fn main()') + '\n}\n'
with tempfile.TemporaryDirectory() as d:
    p = pathlib.Path(d, 'm.rs')
    p.write_text('#![allow(dead_code)]\n' + ''.join(modul(i, k) for i, (_, _, k) in enumerate(calon)) + 'fn main() {\n' + ''.join(f'p{i}::main(); println!("\\n@@{i}");\n' for i in range(len(calon))) + '}')
    r = subprocess.run(['rustc', '--edition', '2021', '-o', d + '/m', str(p)], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr[:6000])
    if '-v' in sys.argv and 'warning' in r.stderr: print(r.stderr[:3000])
    keluar = subprocess.run([d + '/m'], capture_output=True, text=True, check=True).stdout
jawab, sisa = [], keluar
for i in range(len(calon)): x, sisa = sisa.split(f'\n@@{i}\n', 1); jawab.append(x.strip())
hasil = []
for topik, daftar in POLA.items():
    for f in daftar:
        c = [(k, j) for (t, n, k), j in zip(calon, jawab) if n == f.__name__ and t == topik]
        # dahulukan varian dengan jawaban berbeda
        pilih, lihat = [], set()
        for k, j in c:
            if j not in lihat: pilih.append((k, j)); lihat.add(j)
        pilih = (pilih + [x for x in c if x not in pilih])[:6]
        assert len(pilih) == 6 and len({j for _, j in pilih}) >= 3, (f.__name__, pilih)
        for i, (k, j) in enumerate(pilih):
            assert j and '\n' not in j, (f.__name__, j)
            hasil.append(dict(id=f'R{f.__name__}-{i + 1}', pola='R' + f.__name__, topik=topik, kode=k, jawab=j))
f = pathlib.Path(__file__).parent.parent / 'server/data/ujian-rust.json'
teks = json.dumps(hasil, ensure_ascii=False, indent=0) + '\n'
if '--cek' in sys.argv: assert f.read_text() == teks, 'ujian-rust.json tidak sama dengan sumbernya'
else: f.write_text(teks)
print(len(hasil), 'soal')
if '-v' in sys.argv:
    for h in hasil:
        if h['id'].endswith('-1'): print(h['id'], '=>', [x['jawab'] for x in hasil if x['pola'] == h['pola']])
