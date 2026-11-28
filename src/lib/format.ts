export const fmt = (n: number) => new Intl.NumberFormat('id-ID').format(Math.round(n));
export const persen = (x: number) => `${Math.round(x * 100)}%`;
export const waktu = (t: number | string) => new Date(t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
export const relatif = (t: number | string | null) => {
  if (!t) return 'belum pernah';
  const d = (Date.now() - new Date(t).getTime()) / 1000;
  if (d < 60) return 'baru saja';
  if (d < 3600) return `${Math.floor(d / 60)} menit lalu`;
  if (d < 86400) return `${Math.floor(d / 3600)} jam lalu`;
  return `${Math.floor(d / 86400)} hari lalu`;
};
export const inisial = (nama: string) => nama.split(/\s+/).filter(Boolean).slice(0, 2).map((s) => s[0]!.toUpperCase()).join('') || '?';
const WARNA = ['bg-aksen-100 text-aksen-800', 'bg-amber-100 text-amber-800', 'bg-emerald-100 text-emerald-800', 'bg-sky-100 text-sky-800', 'bg-violet-100 text-violet-800', 'bg-rose-100 text-rose-800'];
export const warnaAvatar = (s: string) => WARNA[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % WARNA.length]!;
