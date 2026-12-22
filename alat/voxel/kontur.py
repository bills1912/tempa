from pathlib import Path

import contourpy
import numpy as np

L, T = 2400, 76
x, y = np.meshgrid(np.linspace(0, L, 1201), np.linspace(-6, T + 6, 45))
r = np.random.default_rng(41)
z = np.zeros_like(x)
for _ in range(46):
    p = r.uniform(170, 520)
    s = r.uniform(0, 2 * np.pi)
    n = round(L / p * np.cos(s))
    z += (p / 300) ** 1.1 * np.cos(2 * np.pi * (n * x / L + np.sin(s) * y / p) + r.uniform(0, 2 * np.pi))
g = contourpy.contour_generator(x, y, z)


def halus(k):
    k = k[::3] if len(k) > 9 else k
    d = f'M{k[0][0]:.1f} {k[0][1]:.1f}'
    for a, b in zip(k[1:-1], k[2:]):
        d += f'Q{a[0]:.1f} {a[1]:.1f} {(a[0] + b[0]) / 2:.1f} {(a[1] + b[1]) / 2:.1f}'
    return d + f'L{k[-1][0]:.1f} {k[-1][1]:.1f}'


isi = []
for i, a in enumerate((np.quantile(z, np.linspace(0.004, 0.996, 40)) + np.linspace(z.min(), z.max(), 42)[1:-1]) / 2):
    d = ''.join(halus(k) for k in g.lines(a) if len(k) > 5)
    tebal, pekat = (1.5, 0.5) if i % 5 == 0 else (1, 0.2 + 0.05 * (i % 5))
    isi.append(f'<path d="{d}" stroke-width="{tebal}" opacity="{pekat:.2f}"/>')
svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{L}" height="{T}" viewBox="0 0 {L} {T}" fill="none" stroke="#8f98b0" stroke-linecap="round">{"".join(isi)}</svg>'
(Path(__file__).parents[2] / 'public/img/mendarat/kontur.svg').write_text(svg)
print(len(svg) // 1024, 'KB')
