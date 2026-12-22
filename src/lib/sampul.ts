let beres: () => void = () => {};
export const sampulTerbuka = new Promise<void>((r) => { beres = r; });
let mulai = false;

export function buangSampul() {
  mulai = true;
  document.documentElement.removeAttribute('data-sampul');
  document.getElementById('sampul')?.remove();
  beres();
}

const WARNA = ['#a9ccff', '#c4dcff', '#dbe7ff', '#8fbdff', '#2c5cf0', '#ffb928', '#ff6420', '#16ab8f'];

export async function bukaSampul(siap: Promise<unknown>) {
  if (mulai) return;
  mulai = true;
  const el = document.getElementById('sampul'), akar = document.documentElement;
  if (!el || !akar.hasAttribute('data-sampul')) { buangSampul(); return; }
  const tunda = (ms: number) => new Promise((r) => setTimeout(r, ms));
  await Promise.race([siap, tunda(6000)]).catch(() => {});
  if (akar.hasAttribute('data-sampul-diam') || matchMedia('(prefers-reduced-motion: reduce)').matches) { buangSampul(); return; }
  await tunda(Math.max(0, 2050 - performance.now()));
  if (!el.isConnected) return;
  const kolom = Math.max(5, Math.round(innerWidth / 118)), baris = Math.max(5, Math.round(innerHeight / 118));
  const ubin = document.createElement('div');
  ubin.className = 'sampul-ubin';
  ubin.style.gridTemplate = `repeat(${baris}, 1fr) / repeat(${kolom}, 1fr)`;
  for (let i = 0; i < kolom * baris; i++) {
    const u = document.createElement('i'), y = Math.floor(i / kolom) / baris;
    u.style.setProperty('--w', WARNA[Math.random() < 0.8 ? Math.floor(Math.random() * 4) : 4 + Math.floor(Math.random() * 4)]);
    u.style.setProperty('--d', (Math.random() * 0.45 + (1 - y) * 0.55).toFixed(2));
    ubin.append(u);
  }
  el.append(ubin);
  await tunda(480);
  el.classList.add('sampul-tertutup');
  akar.style.overflow = 'auto';
  await tunda(330);
  beres();
  await tunda(420);
  akar.style.overflow = '';
  buangSampul();
}
