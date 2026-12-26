/** Midtrans Snap (halaman bayar milik Midtrans). Aktif bila MIDTRANS_SERVER_KEY diisi; MIDTRANS_PRODUKSI=1 untuk transaksi sungguhan. */
import crypto from 'node:crypto';
import { alamatSitus } from './email.ts';
import { samaPersis } from './auth.ts';
import { batalkan, cariPesanan, lunaskan, refundkan, type Pesanan } from './langganan.ts';

const KUNCI = (process.env.MIDTRANS_SERVER_KEY ?? '').trim();
const PRODUKSI = process.env.MIDTRANS_PRODUKSI === '1';
const SNAP = process.env.MIDTRANS_SNAP_URL ?? (PRODUKSI ? 'https://app.midtrans.com' : 'https://app.sandbox.midtrans.com');
const API = process.env.MIDTRANS_API_URL ?? (PRODUKSI ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com');
export const midtransAktif = () => Boolean(KUNCI);
/** Sandbox memakai uang simulasi, jadi hanya admin yang bisa memakainya. */
export const GERBANG = PRODUKSI ? 'midtrans' : 'sandbox';
let keadaan = KUNCI ? 'diperiksa' : 'mati';
/** Kunci yang jelas salah tidak dipakai untuk pembeli; admin tetap melihat galatnya. */
export const bisaMidtrans = (peran: string) => midtransAktif() && (peran === 'admin' || (PRODUKSI && ['siap', 'diperiksa', 'tidak terhubung'].includes(keadaan)));
export const keadaanBayar = () => ({ mode: PRODUKSI ? 'produksi' : 'sandbox', kunci: keadaan });
/** Meminta status pesanan yang tidak ada: 401 berarti kunci tidak dikenal di lingkungan itu. */
async function diterima(api: string) {
  const r = await fetch(`${api}/v2/TMP-PERIKSA-KUNCI/status`, { headers: kepala(), signal: AbortSignal.timeout(15000) });
  if (r.status >= 500) throw new Error(`HTTP ${r.status}`);
  const s = (await r.json().catch(() => ({}))) as { status_code?: string };
  return r.status !== 401 && s.status_code !== '401';
}
export async function periksaKunci() {
  if (!KUNCI) return;
  try {
    if (/client/i.test(KUNCI)) keadaan = 'server key berisi client key';
    else if (await diterima(API)) keadaan = /server/i.test(KUNCI_KLIEN) ? 'client key berisi server key' : KUNCI_KLIEN ? 'siap' : 'client key kosong';
    else if (await diterima(PRODUKSI ? 'https://api.sandbox.midtrans.com' : 'https://api.midtrans.com').catch(() => false)) keadaan = PRODUKSI ? 'kunci sandbox di mode produksi' : 'kunci produksi di mode sandbox';
    else keadaan = /server/i.test(KUNCI) ? 'ditolak' : 'bukan format server key';
  } catch { keadaan = 'tidak terhubung'; }
  console.log(`[bayar] Midtrans ${GERBANG}: kunci ${keadaan}`);
}
const KUNCI_KLIEN = (process.env.MIDTRANS_CLIENT_KEY ?? '').trim();
/** Untuk jendela bayar di dalam halaman; tanpa client key, pembeli dialihkan ke halaman Midtrans. */
export const snapWeb = () => (KUNCI && KUNCI_KLIEN && !/server/i.test(KUNCI_KLIEN) ? { url: `${SNAP}/snap/snap.js`, kunci: KUNCI_KLIEN } : null);
export const asalSnap = () => (snapWeb() ? [new URL(SNAP).origin, 'https://*.midtrans.com'] : []);
export const tokenSnap = (tautan: string | null) => tautan?.match(/\/([0-9a-f-]{20,64})(?:[?#].*)?$/i)?.[1] ?? null;
export const midtransProduksi = () => PRODUKSI;
const kepala = () => ({ Authorization: 'Basic ' + Buffer.from(KUNCI + ':').toString('base64'), 'Content-Type': 'application/json', Accept: 'application/json' });

export async function buatHalamanBayar(p: Pick<Pesanan, 'kode' | 'jumlah'>, namaPaket: string, pembeli: { nama: string; email?: string | null }): Promise<string> {
  const r = await fetch(`${SNAP}/snap/v1/transactions`, {
    method: 'POST', headers: kepala(), signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      transaction_details: { order_id: p.kode, gross_amount: p.jumlah },
      item_details: [{ id: namaPaket, name: `Tempa ${namaPaket}`.slice(0, 50), price: p.jumlah, quantity: 1 }],
      customer_details: { first_name: pembeli.nama.slice(0, 100), ...(pembeli.email ? { email: pembeli.email } : {}) },
      callbacks: { finish: `${alamatSitus()}/langganan` },
      expiry: { unit: 'hours', duration: 24 },
    }),
  });
  const d = (await r.json().catch(() => ({}))) as { redirect_url?: string };
  if (!r.ok || !d.redirect_url?.startsWith('http')) throw new Error(`Midtrans menolak (HTTP ${r.status})`);
  return d.redirect_url;
}

type Kabar = { order_id?: unknown; status_code?: unknown; gross_amount?: unknown; signature_key?: unknown };
/** Sejak 28 Oktober 2026 notifikasi ditandatangani dengan Signature Secret Key, yang bisa berbeda dari server key. */
const KUNCI_TANDA = [...(process.env.MIDTRANS_SIGNATURE_KEY ?? '').split(',').map((x) => x.trim()), KUNCI].filter(Boolean);
export function tandaSah(k: Kabar) {
  if (!KUNCI || [k.order_id, k.status_code, k.gross_amount, k.signature_key].some((x) => typeof x !== 'string')) return false;
  return KUNCI_TANDA.some((x) => samaPersis(crypto.createHash('sha512').update(`${k.order_id}${k.status_code}${k.gross_amount}${x}`).digest('hex'), String(k.signature_key)));
}

/** Status selalu diambil langsung dari Midtrans; kabar webhook hanya menjadi pemicunya. */
export async function segarkanPesanan(kode: string): Promise<{ berubah: boolean }> {
  const p = cariPesanan(kode);
  if (!KUNCI || !p || p.gerbang !== GERBANG) return { berubah: false };
  const r = await fetch(`${API}/v2/${encodeURIComponent(kode)}/status`, { headers: kepala(), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`status Midtrans HTTP ${r.status}`);
  const s = (await r.json()) as { order_id?: string; status_code?: string; transaction_status?: string; fraud_status?: string; gross_amount?: string; currency?: string; payment_type?: string };
  if (s.status_code === '404' || s.order_id !== kode) return { berubah: false };
  if (Number(s.gross_amount) !== p.jumlah || (s.currency && s.currency !== 'IDR')) { console.error('[bayar] jumlah tidak cocok:', kode); return { berubah: false }; }
  const t = s.transaction_status;
  if ((t === 'settlement' || t === 'capture') && (!s.fraud_status || s.fraud_status === 'accept')) return { berubah: lunaskan(kode, s.payment_type ?? GERBANG, GERBANG) };
  if (t === 'deny' || t === 'cancel' || t === 'expire') return { berubah: batalkan(kode, 'midtrans') };
  if (t === 'refund' || t === 'chargeback') return { berubah: refundkan(kode, 'midtrans') };
  return { berubah: false };
}
