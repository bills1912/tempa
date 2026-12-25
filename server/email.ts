/** Email transaksi lewat Resend. Aktif bila RESEND_API_KEY dan EMAIL_PENGIRIM diisi. */
const KUNCI = (process.env.RESEND_API_KEY ?? '').trim();
const PENGIRIM = (process.env.EMAIL_PENGIRIM ?? '').trim();
export const emailAktif = () => Boolean(KUNCI && PENGIRIM);
export const alamatSitus = () => (process.env.ALAMAT_SITUS ?? '').trim().replace(/\/+$/, '') || (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : 'http://localhost:3000');

export async function kirimEmail(ke: string, judul: string, isi: string): Promise<boolean> {
  if (!emailAktif()) return false;
  try {
    const r = await fetch(process.env.RESEND_URL ?? 'https://api.resend.com/emails', {
      method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { Authorization: `Bearer ${KUNCI}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: PENGIRIM, to: [ke], subject: judul, text: isi.replaceAll('{alamat}', alamatSitus()) }),
    });
    if (!r.ok) console.error('[email] gagal:', r.status);
    return r.ok;
  } catch (e) { console.error('[email] gagal:', (e as Error).message); return false; }
}
