"""Menjalankan setiap contoh di shared/modul/py-dalam.ts dan mencocokkan keluarannya dengan catatannya."""
import json, pathlib, subprocess, sys
akar = pathlib.Path(__file__).parent.parent
r = subprocess.run(['node', '--experimental-strip-types', '--disable-warning=ExperimentalWarning', '-e', "import('./shared/modul/py-dalam.ts').then((m) => console.log(JSON.stringify(m.DALAM_PY)))"], cwd=akar, capture_output=True, text=True, check=True)
n = gagal = 0
for id_, blok in json.loads(r.stdout).items():
    for b in blok:
        if b['t'] != 'kode': continue
        n += 1
        x = subprocess.run([sys.executable, '-I', '-c', b['kode']], capture_output=True, text=True, timeout=10)
        dapat = 'Keluaran: ' + ' | '.join(y.rstrip() for y in x.stdout.rstrip('\n').split('\n'))
        if x.returncode or dapat != b['catatan']:
            gagal += 1; print('BEDA', id_, b['judul'], '\n  tertulis:', b['catatan'], '\n  hasil   :', dapat, x.stderr[-200:])
print(f'{n} contoh, {gagal} beda')
sys.exit(bool(gagal))
