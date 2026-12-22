from pathlib import Path
import contourpy
import numpy as np

L, T = 1920, 72
x, y = np.meshgrid(np.linspace(0, L, 480), np.linspace(-10, T + 10, 48))
r = np.random.default_rng(12)
z = np.zeros_like(x)
for _ in range(34):
    cx, cy, s, h = r.uniform(-60, L + 60), r.uniform(-60, T + 60), r.uniform(45, 150), r.uniform(-1, 1.4)
    z += h * np.exp(-((x - cx) ** 2 / (2 * (s * 1.5) ** 2) + (y - cy) ** 2 / (2 * (s * 0.55) ** 2)))
g = contourpy.contour_generator(x, y, z)
isi = []
for i, a in enumerate(np.linspace(z.min(), z.max(), 26)[1:-1]):
    d = ''.join('M' + 'L'.join(f'{p[0]:.0f} {p[1]:.0f}' for p in k[::3]) for k in g.lines(a) if len(k) > 6)
    warna, tebal = ('#ff6420', 1.8) if i % 8 == 4 else ('#2c5cf0', 1.5) if i % 4 == 0 else ('#86a4f3', 1.1)
    isi.append(f'<path d="{d}" stroke="{warna}" stroke-width="{tebal}"/>')
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {L} {T}" fill="none" stroke-linejoin="round">{"".join(isi)}</svg>'
(Path(__file__).parents[2] / 'public/img/mendarat/kontur.svg').write_text(svg)
print(len(svg) // 1024, 'KB')
