/** Kontak penjual bisa berupa nomor WhatsApp atau email; nomor Indonesia diubah menjadi tautan wa.me. */
export function tautanKontak(kontak: string, pesan = ''): { jenis: 'wa' | 'email'; url: string; tampil: string } | null {
  const k = kontak.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(k)) return { jenis: 'email', url: `mailto:${k}${pesan ? `?subject=${encodeURIComponent(pesan)}` : ''}`, tampil: k };
  const n = k.replace(/[\s().-]/g, '').replace(/^\+/, '').replace(/^0/, '62');
  if (!/^\d{9,15}$/.test(n)) return null;
  return { jenis: 'wa', url: `https://wa.me/${n}${pesan ? `?text=${encodeURIComponent(pesan)}` : ''}`, tampil: n.startsWith('62') ? '0' + n.slice(2).replace(/^(\d{3})(\d{4})(\d+)$/, '$1-$2-$3') : '+' + n };
}
