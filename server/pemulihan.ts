/**
 * Pemulihan akun admin (lupa username/kata sandi) tanpa akses ke database:
 * isi variabel Railway PULIHKAN_ADMIN dengan kata sandi baru (min. 12 karakter), lalu deploy.
 * Saat start, kata sandi admin aktif pertama diganti SEKALI untuk nilai itu (sidik disimpan di DATA_DIR),
 * semua sesinya dicabut, dan username admin dicetak ke log (kata sandi TIDAK dicetak).
 * Setelah berhasil masuk, kosongkan/hapus variabel tersebut.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { db, DATA_DIR } from './db.ts';
import { cabutSemuaSesi, hashSandi } from './auth.ts';

export async function jalankanPemulihanAdmin() {
  const sandi = (process.env.PULIHKAN_ADMIN ?? '').trim();
  if (!sandi) return;
  if (sandi.length < 12) { console.warn('[pemulihan] PULIHKAN_ADMIN diabaikan: minimal 12 karakter.'); return; }
  const berkas = path.join(DATA_DIR, '.pemulihan-admin');
  const sidik = crypto.createHash('sha256').update(sandi).digest('hex');
  try { if (fs.readFileSync(berkas, 'utf8').trim() === sidik) { console.log('[pemulihan] nilai PULIHKAN_ADMIN ini sudah pernah dipakai — lewati. Hapus variabelnya.'); return; } } catch { /* belum ada */ }
  const admins = db.prepare("SELECT id, username, nama, status, totp_aktif FROM pengguna WHERE peran = 'admin' ORDER BY status = 'aktif' DESC, id").all() as { id: number; username: string; nama: string; status: string; totp_aktif: number }[];
  if (!admins.length) { console.warn('[pemulihan] tidak ada akun admin. Daftar pengguna pertama akan menjadi admin.'); return; }
  const a = admins[0]!;
  db.prepare("UPDATE pengguna SET password_hash = ?, status = 'aktif' WHERE id = ?").run(await hashSandi(sandi), a.id);
  cabutSemuaSesi(a.id);
  try { db.prepare('INSERT INTO log_masuk (username, ip, user_agent, hasil) VALUES (?, ?, ?, ?)').run(a.username, '-', 'PULIHKAN_ADMIN', 'kata sandi direset lewat variabel pemulihan'); } catch { /* opsional */ }
  fs.writeFileSync(berkas, sidik);
  console.log(`[pemulihan] kata sandi admin direset. username: "${a.username}" (nama: ${a.nama}${a.totp_aktif ? ', verifikasi 2 langkah AKTIF' : ''}). Admin lain: ${admins.slice(1).map((x) => x.username).join(', ') || '-'}`);
}
