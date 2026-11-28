import type { Context } from 'hono';

/** Galat yang aman ditampilkan ke pengguna (pesan ramah + kode HTTP). */
export class GagalError extends Error {
  status: number;
  constructor(pesan: string, status = 400) {
    super(pesan);
    this.status = status;
  }
}

/**
 * IP klien. Di Railway, X-Real-IP diisi edge proxy (tidak bisa dipalsukan pengunjung).
 * PERCAYA_CLOUDFLARE=1 hanya bila domain di-proxy Cloudflare (pakai CF-Connecting-IP).
 */
const PERCAYA_CLOUDFLARE = process.env.PERCAYA_CLOUDFLARE === '1';
export function ipKlien(c: Context): string {
  const ip = (PERCAYA_CLOUDFLARE && c.req.header('cf-connecting-ip'))
    || c.req.header('x-real-ip')
    || (c.req.header('x-forwarded-for') ?? '').split(',')[0];
  return (ip ?? '').trim().slice(0, 64) || 'lokal';
}

export const teks = (v: unknown, maks = 200) => (typeof v === 'string' ? v.trim().slice(0, maks) : '');

export async function bacaJson(c: Context): Promise<Record<string, unknown>> {
  const b = await c.req.json().catch(() => null);
  return b && typeof b === 'object' && !Array.isArray(b) ? (b as Record<string, unknown>) : {};
}
