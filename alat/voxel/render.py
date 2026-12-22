import base64, io, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

KELUAR = Path(__file__).parents[2] / 'public/img/mendarat'
PANORAMA = ['padang', 'hutan', 'pelabuhan', 'karat', 'gunung']
TIER = ['tambang', 'desa', 'kota', 'pabrik', 'orbit']
KOTAK = [*[f'kotak-{i}' for i in range(1, 6)], *[f'kotak-{n}' for n in ('cerita', 'modul', 'akademi', 'visualizer', 'gim')]]
UKURAN = {**{n: (1000, 880) if n[-1].isdigit() else (1200, 560) for n in KOTAK}, **{f'{n}{x}': (2000, 900) for n in PANORAMA for x in ('', '-jauh')}, **{f'{n}{x}': (2000, 1500) for n in TIER for x in ('', '-jauh')},
          'hero': (1920, 1080), 'hero-hp': (1138, 1600), 'cek': (360, 420), 'lori': (360, 260), 'balok': (240, 240)}
SEMUA = ['hero', 'hero-hp', 'tier-1', 'tier-2', 'tier-3', 'tier-4', 'tier-5', 'modul', 'cerita', 'akademi', 'visualizer', 'cek', 'lori', 'bara-angkat', 'bara-pukul', 'awan', 'pulau-1', 'pulau-2', 'pulau-3',
         *[f'{n}{x}' for n in PANORAMA + TIER for x in ('', '-jauh')], *KOTAK]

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
        if n in KOTAK:
            kabut, tebal = h.evaluate("(k => [k.dataset.kabut, Number(k.dataset.tebal)])(document.getElementById('k'))")
            dasar = Image.new('RGB', g.size, kabut)
            dasar.paste(g, (0, 0), g)
            g = Image.blend(dasar, Image.new('RGB', g.size, kabut), tebal)
        g.save(KELUAR / f'{n}.webp', quality=84, method=5)
        if w == 2000:
            g.resize((1000, t // 2), Image.LANCZOS).save(KELUAR / f'{n}-kecil.webp', quality=80, method=5)
        print(n, g.size, (KELUAR / f'{n}.webp').stat().st_size // 1024, 'KB')
    b.close()
