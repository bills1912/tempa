/** Jendela pembayaran Midtrans yang terbuka di dalam halaman Tempa. */
type Opsi = { onSuccess: () => void; onPending: () => void; onError: () => void; onClose: () => void };
declare global { interface Window { snap?: { pay: (token: string, o: Opsi) => void } } }
let muat: Promise<void> | null = null;
function siapkan(url: string, kunci: string) {
  muat ??= new Promise<void>((ya, tidak) => {
    const s = document.createElement('script');
    const batas = setTimeout(() => tidak(new Error('waktu habis')), 15000);
    s.src = url; s.dataset.clientKey = kunci;
    s.onload = () => { clearTimeout(batas); if (window.snap) ya(); else tidak(new Error('snap kosong')); };
    s.onerror = () => { clearTimeout(batas); tidak(new Error('gagal dimuat')); };
    document.head.append(s);
  }).catch((e) => { muat = null; throw e; });
  return muat;
}
export type HasilSnap = 'sukses' | 'menunggu' | 'gagal' | 'ditutup';
export async function bayarSnap(cfg: { url: string; kunci: string }, token: string): Promise<HasilSnap> {
  await siapkan(cfg.url, cfg.kunci);
  return new Promise((ya) => window.snap!.pay(token, { onSuccess: () => ya('sukses'), onPending: () => ya('menunggu'), onError: () => ya('gagal'), onClose: () => ya('ditutup') }));
}
