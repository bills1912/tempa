/**
 * AKUN SAYA: progres belajar, ganti kata sandi, sesi aktif, verifikasi 2 langkah.
 */
import { Hono } from 'hono';
import QRCode from 'qrcode';
import { db } from '../db.ts';
import { bacaSesi, cabutSemuaSesi, cabutSesi, cocokSandi, hashSandi, type Env } from '../auth.ts';
import { alamatOtpauth, cekKodeTotp, cekSandiBaru, rahasiaTotpBaru } from '../keamanan.ts';
import { bersihkan, progresKosong } from '../../shared/progres.ts';
import { GagalError, bacaJson } from '../util.ts';

export const akun = new Hono<Env>();

/* ---------- Progres belajar ---------- */
akun.get('/progres', (c) => {
  const r = db.prepare('SELECT data FROM progres WHERE pengguna_id = ?').get(c.get('pengguna').id) as { data: string } | undefined;
  return c.json({ progres: r ? JSON.parse(r.data) : progresKosong() });
});
akun.put('/progres', async (c) => {
  const body = await bacaJson(c);
  const bersih = bersihkan(body.progres);
  const data = JSON.stringify(bersih);
  if (data.length > 256 * 1024) throw new GagalError('Data progres terlalu besar.', 413);
  db.prepare('INSERT INTO progres (pengguna_id, data, diperbarui) VALUES (?, ?, ?) ON CONFLICT(pengguna_id) DO UPDATE SET data = excluded.data, diperbarui = excluded.diperbarui')
    .run(c.get('pengguna').id, data, Date.now());
  return c.json({ ok: true });
});

/* ---------- Ganti kata sandi (semua sesi lain dicabut) ---------- */
akun.post('/akun/ganti-sandi', async (c) => {
  const p = c.get('pengguna');
  const { lama, baru } = await bacaJson(c);
  const r = db.prepare('SELECT password_hash FROM pengguna WHERE id = ?').get(p.id) as { password_hash: string };
  if (typeof lama !== 'string' || !(await cocokSandi(lama, r.password_hash))) throw new GagalError('Kata sandi lama salah.');
  const sandi = cekSandiBaru(baru, p.username, p.peran);
  db.prepare('UPDATE pengguna SET password_hash = ? WHERE id = ?').run(await hashSandi(sandi), p.id);
  cabutSemuaSesi(p.id, bacaSesi(c)!.id);
  return c.json({ ok: true });
});

/* ---------- Sesi aktif ---------- */
type BarisSesi = { id: string; pengguna_id: number; nama?: string; username?: string; dibuat: number; terakhir_aktif: number; ip: string | null; user_agent: string | null };
export function perangkat(ua: string | null) {
  const u = ua ?? '';
  const b = /Edg\//.test(u) ? 'Edge' : /OPR\//.test(u) ? 'Opera' : /Firefox\//.test(u) ? 'Firefox' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : 'Peramban lain';
  const os = /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Windows/.test(u) ? 'Windows' : /Mac OS X/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'perangkat lain';
  return `${b} · ${os}`;
}
export const SESI_BERLAKU = 's.dicabut IS NULL AND s.dibuat > ? AND s.terakhir_aktif > ?';
export const batasWaktu = () => [Date.now() - 14 * 864e5, Date.now() - 3 * 864e5];
export const rapikanSesi = (s: BarisSesi, idSaya?: string) => ({
  id: s.id, nama: s.nama, username: s.username, perangkat: perangkat(s.user_agent), ip: s.ip,
  masuk: new Date(s.dibuat).toISOString(), terakhir_aktif: new Date(s.terakhir_aktif).toISOString(), ini: s.id === idSaya,
});
akun.get('/akun/sesi', (c) => {
  const saya = bacaSesi(c)!;
  const rows = db.prepare(`SELECT * FROM sesi s WHERE s.pengguna_id = ? AND ${SESI_BERLAKU} ORDER BY s.terakhir_aktif DESC`).all(c.get('pengguna').id, ...batasWaktu()) as BarisSesi[];
  return c.json(rows.map((s) => rapikanSesi(s, saya.id)));
});
akun.post('/akun/sesi/keluar-lain', (c) => {
  cabutSemuaSesi(c.get('pengguna').id, bacaSesi(c)!.id);
  return c.json({ ok: true });
});
akun.delete('/akun/sesi/:id', (c) => {
  const id = c.req.param('id') ?? '';
  const s = db.prepare('SELECT pengguna_id FROM sesi WHERE id = ?').get(id) as { pengguna_id: number } | undefined;
  if (!s || s.pengguna_id !== c.get('pengguna').id) throw new GagalError('Sesi tidak ditemukan.', 404);
  cabutSesi(id);
  return c.json({ ok: true });
});

/* ---------- Verifikasi 2 langkah ---------- */
akun.post('/akun/2fa/mulai', async (c) => {
  const p = c.get('pengguna');
  if (p.totp_aktif) throw new GagalError('Verifikasi 2 langkah sudah aktif. Matikan dulu bila ingin mengganti HP.');
  const rahasia = rahasiaTotpBaru();
  db.prepare('UPDATE pengguna SET totp_rahasia = ?, totp_aktif = 0 WHERE id = ?').run(rahasia, p.id);
  return c.json({ rahasia, qr: await QRCode.toDataURL(alamatOtpauth(rahasia, p.username), { margin: 1, width: 220 }) });
});
akun.post('/akun/2fa/aktifkan', async (c) => {
  const p = c.get('pengguna');
  const { kode } = await bacaJson(c);
  const r = db.prepare('SELECT totp_rahasia FROM pengguna WHERE id = ?').get(p.id) as { totp_rahasia: string | null };
  if (!r.totp_rahasia || !cekKodeTotp(r.totp_rahasia, kode)) throw new GagalError('Kode belum cocok. Pastikan jam HP tepat, lalu masukkan 6 angka terbaru.');
  db.prepare('UPDATE pengguna SET totp_aktif = 1 WHERE id = ?').run(p.id);
  cabutSemuaSesi(p.id, bacaSesi(c)!.id);
  return c.json({ ok: true });
});
akun.post('/akun/2fa/matikan', async (c) => {
  const p = c.get('pengguna');
  const { sandi } = await bacaJson(c);
  const r = db.prepare('SELECT password_hash FROM pengguna WHERE id = ?').get(p.id) as { password_hash: string };
  if (typeof sandi !== 'string' || !(await cocokSandi(sandi, r.password_hash))) throw new GagalError('Kata sandi salah.');
  db.prepare('UPDATE pengguna SET totp_aktif = 0, totp_rahasia = NULL WHERE id = ?').run(p.id);
  return c.json({ ok: true });
});
