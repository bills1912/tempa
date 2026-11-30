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
