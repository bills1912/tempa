/**
 * API MASTER ADMIN — dipanggil HANYA oleh server aplikasi "Master Admin" (repo bills1912/master-admin-apps), protokol 1.
 * Protokol sama dengan Seemitra Lite & Auto POK, tetapi Tempa tidak memakai satker (`multiSatker: false`).
 *
 * Keamanan: setiap permintaan ditandatangani HMAC-SHA256 dengan rahasia bersama MASTER_API_SECRET
 * (variabel Railway, minimal 32 karakter, sama persis dengan yang disimpan di Master Admin).
 *   X-Master-Waktu : waktu kirim (milidetik)  → ditolak bila selisih > 5 menit
 *   X-Master-Nonce : acak sekali pakai        → ditolak bila dipakai ulang (anti replay)
 *   X-Master-Tanda : hex(HMAC(rahasia, METHOD \n PATH?QUERY \n WAKTU \n NONCE \n sha256(BODY)))
 * Tanpa MASTER_API_SECRET, seluruh API ini mati (503).
 *
 * Login sekali klik (SSO): POST /api/master/sso {penggunaId?} → token 60 detik → GET /api/sso/<token>
 * → sesi SATU akun nyata (bawaan: admin aktif pertama), ditandai `sesi.lewat` sehingga kata sandi & 2 langkah
 * pemilik akun tidak bisa diubah dari sesi itu.
 */
import { Hono, type Context } from 'hono';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { db, ambilPengaturan, simpanModePendaftaran, type ModePendaftaran } from '../db.ts';
import { buatSesi, cabutSemuaSesi, cabutSesi, hashSandi, type Peran } from '../auth.ts';
import { bersihkan, ringkasan } from '../../shared/progres.ts';
import { SESI_BERLAKU, batasWaktu, perangkat } from './akun.ts';
import { hashToken } from './admin.ts';
import { GagalError } from '../util.ts';
import { kendali } from '../fitur.ts';
import { infoJual, instruksiBayar } from '../langganan.ts';
import { aturPenjualan } from './jual.ts';
import { DAFTAR_PAKET, namaPaket } from '../../shared/paket.ts';

const RAHASIA = (process.env.MASTER_API_SECRET ?? '').trim();
const sha = (b: string | Buffer) => crypto.createHash('sha256').update(b).digest('hex');
const teks = (v: unknown, maks: number) => (typeof v === 'string' ? v.trim().slice(0, maks) : '');
const PERAN: Peran[] = ['admin', 'mentor', 'pelajar'];
const MODE: ModePendaftaran[] = ['undangan', 'persetujuan', 'terbuka'];
const nonceTerpakai = new Map<string, number>();
setInterval(() => { const t = Date.now() - 11 * 60e3; for (const [k, v] of nonceTerpakai) if (v < t) nonceTerpakai.delete(k); }, 60e3).unref();
const asal = (c: Context) => (process.env.RAILWAY_PUBLIC_DOMAIN ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}` : `https://${c.req.header('host')}`);
/** Catatan masuk Tempa juga dipakai untuk mencatat tindakan Master Admin (Tempa tidak punya tabel riwayat). */
const catat = (username: string, hasil: string) =>
  db.prepare('INSERT INTO log_masuk (username, ip, user_agent, hasil) VALUES (?, NULL, ?, ?)').run(username.slice(0, 64), 'Master Admin', hasil.slice(0, 200));

export const apiMaster = new Hono();

/* ---------- Pemeriksaan tanda tangan ---------- */
apiMaster.use('/master/*', async (c, next) => {
  if (RAHASIA.length < 32) return c.json({ pesan: 'API Master belum diaktifkan (MASTER_API_SECRET belum diatur).' }, 503);
  const waktu = Number(c.req.header('x-master-waktu'));
  const nonce = c.req.header('x-master-nonce') ?? '';
  const tanda = c.req.header('x-master-tanda') ?? '';
  if (!Number.isFinite(waktu) || Math.abs(Date.now() - waktu) > 5 * 60e3) return c.json({ pesan: 'Waktu permintaan tidak valid.' }, 401);
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(nonce) || nonceTerpakai.has(nonce)) return c.json({ pesan: 'Permintaan ditolak (nonce).' }, 401);
  const mentah = Buffer.from(await c.req.arrayBuffer());
  const u = new URL(c.req.url);
  const harap = crypto.createHmac('sha256', RAHASIA).update(`${c.req.method}\n${u.pathname}${u.search}\n${waktu}\n${nonce}\n${sha(mentah)}`).digest('hex');
  const a = Buffer.from(harap), b = Buffer.from(tanda);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return c.json({ pesan: 'Tanda tangan Master Admin tidak valid.' }, 401);
  nonceTerpakai.set(nonce, Date.now());
  let isi: unknown = {};
  if (mentah.length) { try { isi = JSON.parse(mentah.toString('utf8')); } catch { return c.json({ pesan: 'Format data tidak valid.' }, 400); } }
  c.set('isiMaster' as never, isi as never);
  await next();
});
const isi = (c: Context) => (c.get('isiMaster' as never) ?? {}) as Record<string, unknown>;
const n = (q: string, ...p: (string | number)[]) => (db.prepare(q).get(...p) as { n: number }).n;

/* ---------- Info ---------- */

/** Versi aplikasi (dari "version" di package.json) + kode commit build Railway — ditampilkan sebagai chip di Master Admin. */
const VERSI = (() => {
  for (const p of ['../../package.json']) {
    try { const v = JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8')); if (v.versi || v.version) return String(v.versi ?? v.version); } catch { /* coba berikutnya */ }
  }
  return null;
})();
const KOMIT = (process.env.RAILWAY_GIT_COMMIT_SHA ?? '').slice(0, 7) || null;

apiMaster.get('/master/info', (c) => c.json({
  aplikasi: 'tempa', nama: 'Tempa', protokol: 1, versi: VERSI, komit: KOMIT,
  keterangan: 'Bengkel latihan coding bertier: tantangan, skor, sertifikasi, dan pantauan progres tim',
  peran: [
    { kode: 'admin', nama: 'Admin', keterangan: 'Kelola pengguna, undangan, dan pengaturan + semua fitur belajar' },
    { kode: 'mentor', nama: 'Mentor', keterangan: 'Memantau progres tim + semua fitur belajar' },
    { kode: 'pelajar', nama: 'Pelajar', keterangan: 'Mengerjakan tantangan & melihat skornya sendiri' },
  ],
  jumlahSatker: 0, jumlahPengguna: n("SELECT COUNT(*) n FROM pengguna WHERE status = 'aktif'"),
  aktivitasTerakhir: (db.prepare("SELECT MAX(waktu) w FROM log_masuk WHERE hasil LIKE 'berhasil%'").get() as { w: string | null }).w,
  caraBuatPengguna: 'undangan', multiSatker: false,
  fitur: ['statistik', 'log-masuk', 'sesi', 'pengaturan', 'sso-pengguna', 'batal-undangan', 'progres', 'hapus-pengguna', 'kendali-fitur', 'kelola-undangan'],
}));

/* ---------- Kendali fitur (aktif/nonaktif per peran atau pengguna) ---------- */
apiMaster.get('/master/kendali-fitur', (c) => c.json({
  ...kendali.untukMaster([{ kode: 'admin', nama: 'Admin' }, { kode: 'mentor', nama: 'Mentor' }, { kode: 'pelajar', nama: 'Pelajar' }]),
  catatan: 'Beranda, Pengaturan akun, dan Panduan selalu aktif.',
}));
apiMaster.patch('/master/kendali-fitur', (c) => {
  try { kendali.simpan(isi(c), PERAN); } catch (e) { throw new GagalError((e as Error).message); }
  return c.json({ ok: true });
});

/* ---------- Ringkasan (kartu angka) ---------- */
apiMaster.get('/master/statistik', (c) => {
  const baris = db.prepare("SELECT g.data FROM pengguna p JOIN progres g ON g.pengguna_id = p.id WHERE p.status = 'aktif'").all() as { data: string }[];
  const r = baris.map((x) => ringkasan(bersihkan(JSON.parse(x.data))));
  const minggu = Date.now() - 7 * 864e5;
  const rata = r.length ? Math.round(r.reduce((s, x) => s + x.rating, 0) / r.length) : 0;
  return c.json({ kartu: [
    { label: 'Pengguna aktif', nilai: n("SELECT COUNT(*) n FROM pengguna WHERE status = 'aktif'") },
    { label: 'Menunggu persetujuan', nilai: n("SELECT COUNT(*) n FROM pengguna WHERE status = 'menunggu'"), peringatan: n("SELECT COUNT(*) n FROM pengguna WHERE status = 'menunggu'") > 0 },
    { label: 'Mentor', nilai: n("SELECT COUNT(*) n FROM pengguna WHERE status = 'aktif' AND peran = 'mentor'") },
    { label: 'Pelajar', nilai: n("SELECT COUNT(*) n FROM pengguna WHERE status = 'aktif' AND peran = 'pelajar'") },
    { label: 'Berlatih 7 hari terakhir', nilai: r.filter((x) => (x.terakhir ?? 0) > minggu).length },
    { label: 'Rata-rata Tempa Rating', nilai: rata },
    { label: 'Tantangan dikuasai (total)', nilai: r.reduce((s, x) => s + x.dikuasai, 0) },
    { label: 'Undangan aktif', nilai: n("SELECT COUNT(*) n FROM undangan WHERE dipakai IS NULL AND dibatalkan IS NULL AND kedaluwarsa > datetime('now','localtime')") },
  ] });
});

/* ---------- Pengguna (+ undangan yang belum dipakai) ---------- */
apiMaster.get('/master/pengguna', (c) => {
  const rows = db.prepare(`SELECT p.id, p.username, p.nama, p.peran, p.status, p.totp_aktif, p.dibuat, g.data,
      (SELECT MAX(waktu) FROM log_masuk l WHERE l.username = p.username COLLATE NOCASE AND l.hasil LIKE 'berhasil%') AS masuk
    FROM pengguna p LEFT JOIN progres g ON g.pengguna_id = p.id ORDER BY p.status = 'menunggu' DESC, p.peran = 'admin' DESC, p.nama`).all() as
    { id: number; username: string; nama: string; peran: string; status: string; totp_aktif: number; dibuat: string; data: string | null; masuk: string | null }[];
  const undangan = db.prepare(`SELECT id, peran, untuk, kedaluwarsa FROM undangan WHERE dipakai IS NULL AND dibatalkan IS NULL AND kedaluwarsa > datetime('now','localtime') ORDER BY id DESC`).all() as
    { id: number; peran: string; untuk: string | null; kedaluwarsa: string }[];
  return c.json([
    ...rows.map((u) => {
      const g = u.data ? ringkasan(bersihkan(JSON.parse(u.data))) : null;
      return {
        id: u.id, username: u.username, nama: u.nama, peran: u.peran, aktif: u.status === 'aktif', menunggu: u.status === 'menunggu', dibuatPada: u.dibuat, loginTerakhir: u.masuk,
        keterangan: [u.status === 'menunggu' ? 'Menunggu persetujuan' : '', u.totp_aktif ? 'Verifikasi 2 langkah aktif' : ''].filter(Boolean).join(' · '),
        progres: g ? { rating: g.rating, dikuasai: g.dikuasai, total: g.total, beruntun: g.beruntun, menit7: g.menit7, tier: g.tierSertifikat, terakhir: g.terakhir ? new Date(g.terakhir).toISOString() : null } : null,
      };
    }),
    ...undangan.map((x) => ({ id: -x.id, username: '(dipilih saat daftar)', nama: x.untuk ?? 'Undangan', peran: x.peran, aktif: false, undangan: true,
      keterangan: `Undangan belum dipakai · berlaku s.d. ${x.kedaluwarsa}` })),
  ]);
});

/** Undangan pengguna baru (tautan sekali pakai, 72 jam). */
apiMaster.post('/master/pengguna', (c) => {
  const b = isi(c);
  const peran = PERAN.includes(b.peran as Peran) ? (b.peran as Peran) : 'pelajar';
  const nama = teks(b.nama, 100);
  const token = crypto.randomBytes(24).toString('base64url');
  db.prepare("INSERT INTO undangan (hash_token, peran, untuk, dibuat_oleh, kedaluwarsa) VALUES (?, ?, ?, NULL, datetime('now','localtime','+72 hours'))").run(hashToken(token), peran, nama || null);
  catat('master-admin', `tindakan Master Admin: buat undangan ${peran}${nama ? ` (${nama})` : ''}`);
  return c.json({ tautanUndangan: `${asal(c)}/?undangan=${token}`, berlakuJam: 72 });
});
apiMaster.post('/master/undangan/batal', (c) => {
  const id = Math.abs(Number(isi(c).id));
  const r = db.prepare("UPDATE undangan SET dibatalkan = datetime('now','localtime') WHERE id = ? AND dipakai IS NULL AND dibatalkan IS NULL").run(id);
  if (!r.changes) throw new GagalError('Undangan tidak ditemukan atau sudah dipakai.', 404);
  catat('master-admin', 'tindakan Master Admin: batalkan undangan');
  return c.json({ ok: true });
});

/* Kelola undangan yang belum dipakai: hapus permanen, atau buat tautan baru (tautan hanya disimpan sebagai hash,
   jadi tautan lama tidak bisa ditampilkan lagi — yang baru menggantikannya dan masa berlaku diperpanjang 72 jam). */
apiMaster.post('/master/undangan/hapus', (c) => {
  const id = Math.abs(Number(isi(c).id));
  const r = db.prepare('DELETE FROM undangan WHERE id = ? AND dipakai IS NULL').run(id);
  if (!r.changes) throw new GagalError('Undangan tidak ditemukan atau sudah dipakai.', 404);
  catat('master-admin', 'tindakan Master Admin: hapus undangan');
  return c.json({ ok: true });
});
apiMaster.post('/master/undangan/tautan', (c) => {
  const id = Math.abs(Number(isi(c).id));
  const token = crypto.randomBytes(24).toString('base64url');
  const r = db.prepare("UPDATE undangan SET hash_token = ?, dibatalkan = NULL, kedaluwarsa = datetime('now','localtime','+72 hours') WHERE id = ? AND dipakai IS NULL").run(hashToken(token), id);
  if (!r.changes) throw new GagalError('Undangan tidak ditemukan atau sudah dipakai.', 404);
  catat('master-admin', 'tindakan Master Admin: buat ulang tautan undangan');
  return c.json({ tautanUndangan: `${asal(c)}/?undangan=${token}`, berlakuJam: 72 });
});

/** Ubah peran / status / setujui / reset kata sandi. */
apiMaster.patch('/master/pengguna/:id', async (c) => {
  const id = Number(c.req.param('id'));
  const b = isi(c);
  const u = db.prepare('SELECT id, username, peran, status FROM pengguna WHERE id = ?').get(id) as { id: number; username: string; peran: Peran; status: string } | undefined;
  if (!u) throw new GagalError('Pengguna tidak ditemukan.', 404);
  const peran = b.peran === undefined ? u.peran : PERAN.includes(b.peran as Peran) ? (b.peran as Peran) : null;
  const status = b.aktif === undefined ? u.status : b.aktif ? 'aktif' : 'nonaktif';
  if (!peran) throw new GagalError('Peran tidak valid.');
  if (u.peran === 'admin' && u.status === 'aktif' && (peran !== 'admin' || status !== 'aktif')) {
    if (n("SELECT COUNT(*) n FROM pengguna WHERE peran = 'admin' AND status = 'aktif' AND id <> ?", id) === 0) throw new GagalError('Harus selalu ada minimal satu admin aktif.');
  }
  let sandiBaru: string | null = null;
  if (b.resetPassword === true) {
    const huruf = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    sandiBaru = Array.from({ length: 14 }, () => huruf[crypto.randomInt(huruf.length)]).join('') + '!';
    db.prepare('UPDATE pengguna SET password_hash = ? WHERE id = ?').run(await hashSandi(sandiBaru), id);
  }
  db.prepare('UPDATE pengguna SET peran = ?, status = ? WHERE id = ?').run(peran, status, id);
  if (sandiBaru || peran !== u.peran || status !== 'aktif') cabutSemuaSesi(id);
  catat(u.username, `tindakan Master Admin: ${[peran !== u.peran ? `peran ${u.peran} → ${peran}` : '', status !== u.status ? `status ${u.status} → ${status}` : '', sandiBaru ? 'kata sandi direset' : ''].filter(Boolean).join(', ') || 'tanpa perubahan'}`);
  return c.json({ ok: true, passwordSementara: sandiBaru });
});

/** Hapus akun permanen. Sesi & progres ikut terhapus (ON DELETE CASCADE); undangan buatannya tetap ada tanpa pembuat.
 *  Master Admin wajib mengirim username sebagai konfirmasi. */
apiMaster.post('/master/pengguna/:id/hapus', (c) => {
  const id = Number(c.req.param('id'));
  const b = isi(c);
  const u = db.prepare('SELECT id, username FROM pengguna WHERE id = ?').get(id) as { id: number; username: string } | undefined;
  if (!u) throw new GagalError('Pengguna tidak ditemukan.', 404);
  if (String(b.konfirmasi ?? '').trim().toLowerCase() !== u.username.toLowerCase()) throw new GagalError('Konfirmasi username tidak cocok.');
  db.prepare('DELETE FROM pengguna WHERE id = ?').run(id);
  catat(u.username, 'tindakan Master Admin: akun dihapus permanen');
  return c.json({ ok: true });
});

/* ---------- Pengaturan aplikasi (formulir dibangun otomatis di Master Admin) ---------- */
const JUAL = { jual_mode: 'mode', kontak: 'kontak', penjual: 'penjual', instruksi_bayar: 'instruksi' } as const;
const bagianJual = () => {
  const j = infoJual();
  return { judul: 'Penjualan', keterangan: 'Paket Tempa Reguler dan Pro. Pesanan dan tanda lunas ada di Tempa: Pengaturan, tab Penjualan.', isian: [
    { kunci: 'jual_mode', label: 'Mode penjualan', jenis: 'pilihan', nilai: j.mode, opsi: [
      { nilai: 'tutup', label: 'Ditutup', keterangan: 'Harga dan daftar tunggu disembunyikan' },
      { nilai: 'tunggu', label: 'Daftar tunggu', keterangan: 'Harga tampil, pengunjung meninggalkan email' },
      { nilai: 'buka', label: 'Dibuka', keterangan: 'Bisa dipesan, isi berbayar terkunci untuk pelajar tanpa paket. Pendaftaran tidak boleh hanya lewat undangan' },
    ] },
    ...DAFTAR_PAKET.map((k) => ({ kunci: `harga_${k}`, label: `Harga ${namaPaket(k)[0]} (Rp)`, jenis: 'angka', nilai: j.harga[k], min: 10000, max: 50e6 })),
    { kunci: 'kontak', label: 'Kontak', jenis: 'teks', nilai: j.kontak, bantuan: 'Nomor WhatsApp atau email. Tampil untuk umum.' },
    { kunci: 'penjual', label: 'Nama penjual', jenis: 'teks', nilai: j.penjual },
    { kunci: 'instruksi_bayar', label: 'Cara bayar manual', jenis: 'teks', nilai: instruksiBayar(), bantuan: 'Dipakai selama Midtrans belum aktif.' },
  ] };
};
apiMaster.get('/master/pengaturan', (c) => c.json({ bagian: [{
  judul: 'Pendaftaran akun', keterangan: 'Siapa yang boleh membuat akun Tempa.',
  isian: [{ kunci: 'mode_pendaftaran', label: 'Mode pendaftaran', jenis: 'pilihan', nilai: ambilPengaturan().mode_pendaftaran, opsi: [
    { nilai: 'undangan', label: 'Hanya lewat undangan', keterangan: 'Paling aman (bawaan): akun hanya bisa dibuat dari tautan undangan' },
    { nilai: 'persetujuan', label: 'Daftar sendiri, perlu persetujuan', keterangan: 'Siapa pun bisa mendaftar, akun aktif setelah disetujui' },
    { nilai: 'terbuka', label: 'Terbuka', keterangan: 'Siapa pun bisa mendaftar dan langsung aktif sebagai pelajar' },
  ] }],
}, bagianJual()] }));
apiMaster.patch('/master/pengaturan', (c) => {
  const nilai = (isi(c).nilai ?? {}) as Record<string, unknown>;
  if (nilai.mode_pendaftaran !== undefined) {
    if (!MODE.includes(nilai.mode_pendaftaran as ModePendaftaran)) throw new GagalError('Mode pendaftaran tidak valid.');
    simpanModePendaftaran(nilai.mode_pendaftaran as ModePendaftaran);
    catat('master-admin', `tindakan Master Admin: mode pendaftaran → ${nilai.mode_pendaftaran}`);
  }
  const jual = Object.entries(JUAL).filter(([k]) => nilai[k] !== undefined);
  const harga = DAFTAR_PAKET.filter((k) => nilai[`harga_${k}`] !== undefined);
  if (jual.length || harga.length) {
    aturPenjualan({ ...Object.fromEntries(jual.map(([k, v]) => [v, nilai[k]])), harga: Object.fromEntries(harga.map((k) => [k, nilai[`harga_${k}`]])) });
    catat('master-admin', `tindakan Master Admin: penjualan (${[...jual.map(([k]) => k), ...harga].join(', ')})`);
  }
  return c.json({ ok: true });
});

/* ---------- Catatan masuk & sesi ---------- */
apiMaster.get('/master/log-masuk', (c) => {
  const batas = Math.min(300, Math.max(1, Number(c.req.query('batas')) || 150));
  const rows = db.prepare('SELECT id, waktu, username, ip, user_agent, hasil FROM log_masuk ORDER BY id DESC LIMIT ?').all(batas) as
    { id: number; waktu: string; username: string; ip: string | null; user_agent: string | null; hasil: string }[];
  return c.json(rows.map((r) => ({ id: r.id, waktu: r.waktu, username: r.username, ip: r.ip, perangkat: r.user_agent, hasil: r.hasil, berhasil: /^(berhasil|tindakan Master Admin)/.test(r.hasil) })));
});
apiMaster.get('/master/sesi', (c) => {
  const rows = db.prepare(`SELECT s.id, s.dibuat, s.terakhir_aktif, s.ip, s.user_agent, s.lewat, p.username FROM sesi s JOIN pengguna p ON p.id = s.pengguna_id
    WHERE ${SESI_BERLAKU} ORDER BY s.terakhir_aktif DESC LIMIT 300`).all(...batasWaktu()) as
    { id: string; dibuat: number; terakhir_aktif: number; ip: string | null; user_agent: string | null; lewat: string | null; username: string }[];
  return c.json(rows.map((r) => ({ id: r.id, username: r.username, ip: r.ip, perangkat: perangkat(r.user_agent),
    dibuat: new Date(r.dibuat).toISOString(), terakhirAktif: new Date(r.terakhir_aktif).toISOString(), lewatMasterAdmin: Boolean(r.lewat) })));
});
apiMaster.post('/master/sesi/cabut', (c) => {
  const id = teks(isi(c).id, 64);
  const s = db.prepare('SELECT 1 FROM sesi WHERE id = ? AND dicabut IS NULL').get(id);
  if (!s) throw new GagalError('Sesi tidak ditemukan.', 404);
  cabutSesi(id);
  return c.json({ ok: true });
});

/* ---------- SSO ke satu akun nyata ---------- */
const tokenSso = new Map<string, { nama: string; penggunaId: number; kedaluwarsa: number }>();
setInterval(() => { const t = Date.now(); for (const [k, v] of tokenSso) if (v.kedaluwarsa < t) tokenSso.delete(k); }, 30e3).unref();

apiMaster.post('/master/sso', (c) => {
  const b = isi(c);
  const id = Number(b.penggunaId);
  const u = (Number.isInteger(id) && id > 0
    ? db.prepare("SELECT id, username, nama FROM pengguna WHERE id = ? AND status = 'aktif'").get(id)
    : db.prepare("SELECT id, username, nama FROM pengguna WHERE status = 'aktif' ORDER BY peran = 'admin' DESC, id LIMIT 1").get()) as { id: number; username: string; nama: string } | undefined;
  if (!u) throw new GagalError(Number.isInteger(id) && id > 0 ? 'Akun tidak ditemukan atau tidak aktif.' : 'Tempa belum punya akun aktif.', 404);
  const token = crypto.randomBytes(32).toString('base64url');
  tokenSso.set(sha(token), { nama: teks(b.nama, 80) || 'Master', penggunaId: u.id, kedaluwarsa: Date.now() + 60e3 });
  return c.json({ url: `${asal(c)}/api/sso/${token}`, berlakuDetik: 60, akun: { username: u.username, nama: u.nama } });
});
apiMaster.get('/sso/:token', (c) => {
  const kunci = sha(c.req.param('token') ?? '');
  const t = tokenSso.get(kunci);
  tokenSso.delete(kunci);
  if (!t || t.kedaluwarsa < Date.now()) return c.html('<p style="font-family:sans-serif;padding:2rem">Tautan masuk sudah kedaluwarsa. Buka lagi dari Master Admin.</p>', 410);
  const u = db.prepare("SELECT id, username FROM pengguna WHERE id = ? AND status = 'aktif'").get(t.penggunaId) as { id: number; username: string } | undefined;
  if (!u) return c.html('<p style="font-family:sans-serif;padding:2rem">Akun tidak lagi aktif.</p>', 404);
  buatSesi(c, u.id, t.nama);
  catat(u.username, `berhasil (via Master Admin: ${t.nama})`);
  c.header('Cache-Control', 'no-store');
  return c.redirect('/', 303);
});
