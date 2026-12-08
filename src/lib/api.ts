import { QueryClient } from '@tanstack/react-query';

export class ApiError extends Error {
  status: number;
  constructor(pesan: string, status: number) { super(pesan); this.status = status; }
}

async function minta<T>(metode: string, url: string, isi?: unknown): Promise<T> {
  const r = await fetch('/api' + url, {
    method: metode,
    credentials: 'same-origin',
    headers: isi !== undefined || metode !== 'GET' ? { 'Content-Type': 'application/json' } : undefined,
    body: isi !== undefined ? JSON.stringify(isi) : metode !== 'GET' ? '{}' : undefined,
  });
  let data: unknown = null;
  try { data = await r.json(); } catch { /* bukan JSON */ }
  if (!r.ok) {
    const pesan = data && typeof data === 'object' && 'pesan' in data && typeof data.pesan === 'string' ? data.pesan : `Gagal (HTTP ${r.status})`;
    if (r.status === 401 && !url.startsWith('/auth/')) queryClient.invalidateQueries({ queryKey: ['saya'] });
    // fitur baru saja dimatikan dari Master Admin → muat ulang daftar fitur agar menunya ikut tersembunyi
    if (r.status === 403 && data && typeof data === 'object' && 'kode' in data && data.kode === 'FITUR_NONAKTIF') queryClient.invalidateQueries({ queryKey: ['saya'] });
    throw new ApiError(pesan, r.status);
  }
  return data as T;
}

export const api = {
  get: <T>(url: string) => minta<T>('GET', url),
  post: <T>(url: string, isi?: unknown) => minta<T>('POST', url, isi),
  put: <T>(url: string, isi?: unknown) => minta<T>('PUT', url, isi),
  del: <T>(url: string) => minta<T>('DELETE', url),
};

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 } },
});
