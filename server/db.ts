/**
 * DATABASE (SQLite bawaan Node). Lokasi file: DATA_DIR (di Railway: volume /data).
 * Struktur hanya boleh DITAMBAH lewat migrasi baru di akhir array MIGRASI.
 */
import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const DATA_DIR = process.env.DATA_DIR || path.resolve(import.meta.dirname, '../data');
fs.mkdirSync(DATA_DIR, { recursive: true });
export const db = new DatabaseSync(path.join(DATA_DIR, 'tempa-v2.db'));
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');

const MIGRASI: string[] = [
  `CREATE TABLE pengguna (
     id INTEGER PRIMARY KEY,
     username TEXT NOT NULL UNIQUE COLLATE NOCASE,
     nama TEXT NOT NULL,
     password_hash TEXT NOT NULL,
     peran TEXT NOT NULL CHECK (peran IN ('admin','mentor','pelajar')),
     status TEXT NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif','menunggu','nonaktif')),
     totp_rahasia TEXT, totp_aktif INTEGER NOT NULL DEFAULT 0,
     dibuat TEXT NOT NULL DEFAULT (datetime('now','localtime')));
   CREATE TABLE sesi (
     id TEXT PRIMARY KEY, pengguna_id INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
     dibuat INTEGER NOT NULL, terakhir_aktif INTEGER NOT NULL, dicabut INTEGER, ip TEXT, user_agent TEXT);
   CREATE INDEX sesi_pengguna ON sesi(pengguna_id);
   CREATE TABLE log_masuk (
     id INTEGER PRIMARY KEY, waktu TEXT NOT NULL DEFAULT (datetime('now','localtime')),
     username TEXT, ip TEXT, user_agent TEXT, hasil TEXT);
   CREATE TABLE undangan (
     id INTEGER PRIMARY KEY, hash_token TEXT NOT NULL UNIQUE, peran TEXT NOT NULL, untuk TEXT,
     dibuat_oleh INTEGER REFERENCES pengguna(id) ON DELETE SET NULL,
     dibuat TEXT NOT NULL DEFAULT (datetime('now','localtime')), kedaluwarsa TEXT NOT NULL,
     dipakai TEXT, dipakai_oleh TEXT, dibatalkan TEXT);
   CREATE TABLE pengaturan (kunci TEXT PRIMARY KEY, nilai TEXT NOT NULL);
   CREATE TABLE progres (
     pengguna_id INTEGER PRIMARY KEY REFERENCES pengguna(id) ON DELETE CASCADE,
     data TEXT NOT NULL, diperbarui INTEGER NOT NULL);`,
  /* 2 — sesi yang dibuka dari aplikasi Master Admin (login sekali klik) ditandai nama pengelolanya */
  `ALTER TABLE sesi ADD COLUMN lewat TEXT;`,
  /* 3 — email, organisasi, langganan, pesanan, daftar tunggu, dan hitungan kejadian tanpa identitas */
  `ALTER TABLE pengguna ADD COLUMN email TEXT;
   ALTER TABLE pengguna ADD COLUMN organisasi TEXT;
   ALTER TABLE pengguna ADD COLUMN langganan_sampai INTEGER;
   CREATE UNIQUE INDEX pengguna_email ON pengguna(email COLLATE NOCASE) WHERE email IS NOT NULL;
   ALTER TABLE undangan ADD COLUMN organisasi TEXT;
   CREATE TABLE token_sandi (
     hash TEXT PRIMARY KEY, pengguna_id INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE, kedaluwarsa INTEGER NOT NULL);
   CREATE TABLE pesanan (
     id INTEGER PRIMARY KEY, kode TEXT NOT NULL UNIQUE,
     pengguna_id INTEGER REFERENCES pengguna(id) ON DELETE SET NULL, username TEXT NOT NULL,
     paket TEXT NOT NULL, hari INTEGER NOT NULL, jumlah INTEGER NOT NULL,
     status TEXT NOT NULL DEFAULT 'menunggu' CHECK (status IN ('menunggu','lunas','batal','refund')),
     gerbang TEXT NOT NULL, tautan TEXT, metode TEXT, dibuat INTEGER NOT NULL, dibayar INTEGER, oleh TEXT);
   CREATE INDEX pesanan_pengguna ON pesanan(pengguna_id);
   CREATE TABLE daftar_tunggu (
     id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, asal TEXT, dibuat INTEGER NOT NULL);
   CREATE TABLE kejadian (
     hari TEXT NOT NULL, nama TEXT NOT NULL, jumlah INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (hari, nama));`,
  /* 4 — jawaban pertama Bongkar Kode AI Pro, ujian yang dinilai server, dan sertifikat */
  `CREATE TABLE bongkar_jawab (
     pengguna_id INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE, soal TEXT NOT NULL,
     baris INTEGER NOT NULL, benar INTEGER NOT NULL, dibuat INTEGER NOT NULL, PRIMARY KEY (pengguna_id, soal));
   CREATE TABLE ujian (
     id INTEGER PRIMARY KEY, pengguna_id INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
     soal TEXT NOT NULL, jawaban TEXT NOT NULL, mulai INTEGER NOT NULL, batas INTEGER NOT NULL,
     selesai INTEGER, skor INTEGER, rincian TEXT);
   CREATE INDEX ujian_pengguna ON ujian(pengguna_id);
   CREATE TABLE sertifikat (
     kode TEXT PRIMARY KEY, pengguna_id INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
     nama TEXT NOT NULL, skor INTEGER NOT NULL, total INTEGER NOT NULL, rincian TEXT NOT NULL, dibuat INTEGER NOT NULL);`,
  /* 5 — hash kode pemulihan kata sandi */
  `ALTER TABLE pengguna ADD COLUMN kode_pulih TEXT;`,
  /* 6 — ujian akhir per bahasa dan sertifikat per modul */
  `ALTER TABLE ujian ADD COLUMN bahasa TEXT NOT NULL DEFAULT 'python';
   ALTER TABLE sertifikat ADD COLUMN jenis TEXT NOT NULL DEFAULT 'ujian';
   ALTER TABLE sertifikat ADD COLUMN acuan TEXT NOT NULL DEFAULT 'python';
   CREATE UNIQUE INDEX sertifikat_unik ON sertifikat(pengguna_id, jenis, acuan);`,
  /* 7 — kode diskon dan kode akses (lisensi tim) */
  `CREATE TABLE kode (
     kode TEXT PRIMARY KEY, jenis TEXT NOT NULL CHECK (jenis IN ('diskon','akses')), nilai INTEGER NOT NULL, kuota INTEGER NOT NULL,
     sampai INTEGER, organisasi TEXT, catatan TEXT, aktif INTEGER NOT NULL DEFAULT 1, dibuat INTEGER NOT NULL);
   CREATE TABLE kode_pakai (
     kode TEXT NOT NULL REFERENCES kode(kode) ON DELETE CASCADE, pengguna_id INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE,
     dibuat INTEGER NOT NULL, PRIMARY KEY (kode, pengguna_id));
   ALTER TABLE pesanan ADD COLUMN kode_diskon TEXT;
   ALTER TABLE pesanan ADD COLUMN potongan INTEGER NOT NULL DEFAULT 0;`,
  /* 8 — varian Reguler di samping Pro; langganan_sampai tetap masa aktif Pro */
  `ALTER TABLE pengguna ADD COLUMN reguler_sampai INTEGER;
   ALTER TABLE kode ADD COLUMN varian TEXT NOT NULL DEFAULT 'pro';`,
];

db.exec('CREATE TABLE IF NOT EXISTS migrasi (versi INTEGER PRIMARY KEY)');
const versi = (db.prepare('SELECT COALESCE(MAX(versi), 0) v FROM migrasi').get() as { v: number }).v;
for (let i = versi; i < MIGRASI.length; i++) {
  db.exec('BEGIN');
  try {
    db.exec(MIGRASI[i]);
    db.prepare('INSERT INTO migrasi (versi) VALUES (?)').run(i + 1);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

export function transaksi<T>(fn: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
}

/* ---------- Pengaturan aplikasi (diubah admin dari menu Pengaturan) ---------- */
export type ModePendaftaran = 'undangan' | 'persetujuan' | 'terbuka';
const ambil = (k: string) => (db.prepare('SELECT nilai FROM pengaturan WHERE kunci = ?').get(k) as { nilai: string } | undefined)?.nilai;
const simpan = (k: string, v: string) => db.prepare('INSERT INTO pengaturan (kunci, nilai) VALUES (?, ?) ON CONFLICT(kunci) DO UPDATE SET nilai = excluded.nilai').run(k, v);

export function ambilPengaturan(): { mode_pendaftaran: ModePendaftaran } {
  const m = ambil('mode_pendaftaran');
  return { mode_pendaftaran: m === 'persetujuan' || m === 'terbuka' ? m : 'undangan' };
}
export function simpanModePendaftaran(m: ModePendaftaran) { simpan('mode_pendaftaran', m); }

export const ambilNilai = ambil;
export const simpanNilai = simpan;
export function catatKejadian(nama: string) {
  db.prepare("INSERT INTO kejadian (hari, nama, jumlah) VALUES (date('now','localtime'), ?, 1) ON CONFLICT(hari, nama) DO UPDATE SET jumlah = jumlah + 1").run(nama);
}

/** Kunci rahasia penandatangan cookie sesi. Dari env SESSION_SECRET, atau dibuat sekali & disimpan di DB. */
let rahasia: string | null = null;
export function kunciRahasia(): string {
  if (rahasia) return rahasia;
  const env = (process.env.SESSION_SECRET ?? '').trim();
  if (env.length >= 32) return (rahasia = env);
  let r = ambil('rahasia');
  if (!r) { r = crypto.randomBytes(48).toString('base64url'); simpan('rahasia', r); }
  return (rahasia = r);
}
