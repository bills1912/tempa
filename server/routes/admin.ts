/**
 * ADMIN & MENTOR: kelola pengguna, undangan, mode pendaftaran, sesi, catatan masuk, dan pantauan progres tim.
 */
import { Hono } from 'hono';
import crypto from 'node:crypto';
import { db, ambilPengaturan, simpanModePendaftaran, type ModePendaftaran } from '../db.ts';
import { bacaSesi, cabutSemuaSesi, cabutSesi, wajibAdmin, wajibMentor, type Env, type Peran } from '../auth.ts';
import { bersihkan, ringkasan } from '../../shared/progres.ts';
import { GagalError, bacaJson, ipKlien, teks } from '../util.ts';
import { SESI_BERLAKU, batasWaktu, rapikanSesi } from './akun.ts';

export const admin = new Hono<Env>();
export const hashToken = (t: string) => crypto.createHash('sha256').update(t).digest('hex');
const PERAN: Peran[] = ['admin', 'mentor', 'pelajar'];

/* ---------- Pantauan tim (admin & mentor) ---------- */
admin.get('/tim', wajibMentor, (c) => {
  const saya = c.get('pengguna');
  // mentor hanya melihat organisasinya sendiri; mentor tanpa organisasi hanya melihat anggota tanpa organisasi yang tidak berlangganan sendiri
  const batas = saya.peran === 'admin' ? '' : saya.organisasi ? ' AND p.organisasi = ?' : " AND p.organisasi IS NULL AND NOT EXISTS (SELECT 1 FROM pesanan o WHERE o.pengguna_id = p.id)";
  const rows = db.prepare(`SELECT p.id, p.username, p.nama, p.peran, p.status, g.data FROM pengguna p
    LEFT JOIN progres g ON g.pengguna_id = p.id WHERE p.status = 'aktif'${batas} ORDER BY p.nama`).all(...(saya.peran !== 'admin' && saya.organisasi ? [saya.organisasi] : [])) as { id: number; username: string; nama: string; peran: string; status: string; data: string | null }[];
  return c.json(rows.map((r) => ({ id: r.id, username: r.username, nama: r.nama, peran: r.peran, ...ringkasan(bersihkan(r.data ? JSON.parse(r.data) : null)) })));
});

/* ---------- Pengguna ---------- */
admin.get('/admin/pengguna', wajibAdmin, (c) =>
  c.json(db.prepare('SELECT id, username, nama, peran, status, totp_aktif, dibuat, email, organisasi, langganan_sampai, reguler_sampai FROM pengguna ORDER BY status DESC, nama').all()));

admin.put('/admin/pengguna/:id', wajibAdmin, async (c) => {
  const id = Number(c.req.param('id'));
  const saya = c.get('pengguna');
  const body = await bacaJson(c);
  const target = db.prepare('SELECT id, peran, status FROM pengguna WHERE id = ?').get(id) as { id: number; peran: Peran; status: string } | undefined;
  if (!target) throw new GagalError('Pengguna tidak ditemukan.', 404);
  const peran = body.peran === undefined ? target.peran : (PERAN.includes(body.peran as Peran) ? (body.peran as Peran) : null);
  const status = body.status === undefined ? target.status : (['aktif', 'menunggu', 'nonaktif'].includes(body.status as string) ? (body.status as string) : null);
  if (!peran || !status) throw new GagalError('Peran atau status tidak valid.');
  if (id === saya.id && (peran !== 'admin' || status !== 'aktif')) throw new GagalError('Anda tidak bisa menurunkan peran atau menonaktifkan akun sendiri.');
  if (target.peran === 'admin' && (peran !== 'admin' || status !== 'aktif')) {
    const n = (db.prepare("SELECT COUNT(*) n FROM pengguna WHERE peran = 'admin' AND status = 'aktif'").get() as { n: number }).n;
    if (n <= 1) throw new GagalError('Harus selalu ada minimal satu admin aktif.');
  }
  db.prepare('UPDATE pengguna SET peran = ?, status = ? WHERE id = ?').run(peran, status, id);
  if (typeof body.organisasi === 'string') db.prepare('UPDATE pengguna SET organisasi = ? WHERE id = ?').run(teks(body.organisasi, 80) || null, id);
  if (peran !== target.peran || status !== 'aktif') cabutSemuaSesi(id);
  return c.json({ ok: true });
});

/* ---------- Mode pendaftaran ---------- */
admin.get('/admin/pengaturan', wajibAdmin, (c) => c.json(ambilPengaturan()));
/** Tautan sekali pakai untuk pengguna yang lupa sandi dan tidak punya kode pemulihan. Admin mengirimkannya sendiri. */
admin.post('/admin/pengguna/:id/tautan-sandi', wajibAdmin, (c) => {
  const saya = c.get('pengguna'), id = Number(c.req.param('id'));
  const u = db.prepare("SELECT id, username, peran FROM pengguna WHERE id = ? AND status = 'aktif'").get(id) as { id: number; username: string; peran: Peran } | undefined;
  if (!u) throw new GagalError('Pengguna aktif tidak ditemukan.', 404);
  if (u.peran === 'admin' && saya.lewat) throw new GagalError('Sandi admin tidak bisa diatur ulang dari Master Admin.', 403);
  const token = crypto.randomBytes(32).toString('base64url');
  db.prepare('DELETE FROM token_sandi WHERE pengguna_id = ?').run(u.id);
  db.prepare('INSERT INTO token_sandi (hash, pengguna_id, kedaluwarsa) VALUES (?, ?, ?)').run(hashToken(token), u.id, Date.now() + 24 * 3600e3);
  db.prepare('INSERT INTO log_masuk (username, ip, hasil) VALUES (?, ?, ?)').run(u.username, ipKlien(c), `tautan sandi dibuat admin @${saya.username}`);
  return c.json({ token });
});
admin.put('/admin/pengaturan', wajibAdmin, async (c) => {
  const { mode_pendaftaran } = await bacaJson(c);
  if (!['undangan', 'persetujuan', 'terbuka'].includes(mode_pendaftaran as string)) throw new GagalError('Mode pendaftaran tidak valid.');
  simpanModePendaftaran(mode_pendaftaran as ModePendaftaran);
  return c.json({ ok: true });
});

/* ---------- Undangan (tautan sekali pakai, 72 jam) ---------- */
admin.get('/admin/undangan', wajibAdmin, (c) => c.json(db.prepare(`SELECT id, peran, untuk, organisasi, dibuat, kedaluwarsa, dipakai, dipakai_oleh, dibatalkan FROM undangan
  ORDER BY id DESC LIMIT 100`).all()));
admin.post('/admin/undangan', wajibAdmin, async (c) => {
  const body = await bacaJson(c);
  const peran = PERAN.includes(body.peran as Peran) ? (body.peran as Peran) : 'pelajar';
  const untuk = teks(body.untuk, 100) || null;
  const token = crypto.randomBytes(24).toString('base64url');
  db.prepare("INSERT INTO undangan (hash_token, peran, untuk, dibuat_oleh, organisasi, kedaluwarsa) VALUES (?, ?, ?, ?, ?, datetime('now','localtime','+72 hours'))")
    .run(hashToken(token), peran, untuk, c.get('pengguna').id, teks(body.organisasi, 80) || null);
  return c.json({ token });
});
admin.delete('/admin/undangan/:id', wajibAdmin, (c) => {
  db.prepare("UPDATE undangan SET dibatalkan = datetime('now','localtime') WHERE id = ? AND dipakai IS NULL").run(Number(c.req.param('id')));
  return c.json({ ok: true });
});

/* ---------- Keamanan: sesi semua pengguna & catatan masuk ---------- */
admin.get('/admin/sesi', wajibAdmin, (c) => {
  const saya = bacaSesi(c)!;
  const rows = db.prepare(`SELECT s.*, p.nama, p.username FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id WHERE ${SESI_BERLAKU} ORDER BY s.terakhir_aktif DESC LIMIT 200`)
    .all(...batasWaktu()) as Parameters<typeof rapikanSesi>[0][];
  return c.json(rows.map((s) => rapikanSesi(s, saya.id)));
});
admin.delete('/admin/sesi/:id', wajibAdmin, (c) => {
  cabutSesi(c.req.param('id') ?? '');
  return c.json({ ok: true });
});
admin.get('/admin/log-masuk', wajibAdmin, (c) => c.json(db.prepare('SELECT id, waktu, username, ip, user_agent, hasil FROM log_masuk ORDER BY id DESC LIMIT 200').all()));
