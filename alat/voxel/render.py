import base64, io, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

KELUAR = Path(__file__).parents[2] / 'public/img/mendarat'
UKURAN = {'hero': (1920, 1080), 'cek': (360, 420), 'lori': (360, 260), 'balok': (240, 240)}
SEMUA = ['hero', 'tier-1', 'tier-2', 'tier-3', 'tier-4', 'tier-5', 'modul', 'cerita', 'akademi', 'visualizer', 'cek', 'lori', 'bara-angkat', 'bara-pukul']

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    h = b.new_page()
    h.on('pageerror', lambda e: print('GALAT', e))
    for n in sys.argv[1:] or SEMUA:
        w, t = UKURAN.get(n, (640, 640))
        h.goto(f'http://localhost:5173/alat/voxel/index.html?n={n}&w={w}&h={t}')
        h.wait_for_function("document.title === 'siap'", timeout=120000)
        d = h.evaluate("document.getElementById('k').toDataURL('image/png')")
        g = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1])))
        g.save(KELUAR / f'{n}.webp', quality=84, method=5)
        print(n, g.size, (KELUAR / f'{n}.webp').stat().st_size // 1024, 'KB')
    b.close()
