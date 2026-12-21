"""Menyematkan shared/modul/torch-mini.py ke public/runner/py-worker.js (konstanta TORCH_MINI).
Pakai --cek untuk hanya memastikan keduanya sama."""
import sys
sumber = open('shared/modul/torch-mini.py').read()
assert '`' not in sumber and '${' not in sumber, 'torch-mini.py tidak boleh berisi backtick atau ${'
p = 'public/runner/py-worker.js'
js = open(p).read()
awal = 'const TORCH_MINI = String.raw`'
if awal not in js:
    js = js.replace('let pyodide = null;', awal + '\n' + sumber + '`;\n\nlet pyodide = null;', 1)
else:
    kepala, sisa = js.split(awal, 1)
    lama, ekor = sisa.split('`;', 1)
    if '--cek' in sys.argv:
        if lama.strip() != sumber.strip():
            sys.exit('TORCH_MINI di py-worker.js tidak sama dengan shared/modul/torch-mini.py: jalankan python3 test/sematkan_torch.py')
        sys.exit(0)
    js = kepala + awal + '\n' + sumber + '`;' + ekor
open(p, 'w').write(js)
print('TORCH_MINI disematkan', len(sumber), 'karakter')
