/**
 * Katalog fitur Tempa yang bisa dinyalakan/dimatikan dari Master Admin (tab "Kendali fitur"),
 * untuk semua, per peran (admin/mentor/pelajar), atau per pengguna.
 * Halaman belajar berjalan di browser, jadi penegakannya menyembunyikan menu & halaman (fiturNonaktif di /api/auth/saya);
 * fitur yang memakai API (Tim, kelola pengguna, undangan, log keamanan) juga ditolak di server.
 */
import { db } from './db.ts';
import { buatKendali, type DefFitur } from './kendaliFitur.ts';

const KATALOG: DefFitur[] = [
  { grup: 'Belajar', kode: 'peta', nama: 'Peta Skill & tantangan', keterangan: 'Menu Peta Skill dan halaman tantangan coding.' },
  { grup: 'Belajar', kode: 'modul', nama: 'Modul Belajar', keterangan: 'Jalur materi + latihan per bahasa, Pemula sampai Industri.' },
  { grup: 'Belajar', kode: 'akademi', nama: 'Akademi', keterangan: 'Pelajaran bertahap sebelum tantangan.' },
  { grup: 'Belajar', kode: 'visualizer', nama: 'Visualizer model', keterangan: 'Explainer RF-DETR & YOLO26 dan visualizer model unggahan.' },
  { grup: 'Belajar', kode: 'penempatan', nama: 'Tes Penempatan' },
  { grup: 'Belajar', kode: 'skor', nama: 'Skor & Riwayat' },
  { grup: 'Belajar', kode: 'pengingat', nama: 'Pengingat latihan' },
  { grup: 'Tim', kode: 'tim', nama: 'Halaman Tim', keterangan: 'Memantau progres anggota (mentor & admin).', rute: [['*', /^\/api\/tim\b/]] },
  { grup: 'Administrasi', kode: 'kelola_pengguna', nama: 'Kelola pengguna', keterangan: 'Tab Pengguna di Pengaturan (admin).', rute: [['*', /^\/api\/admin\/pengguna\b/]] },
  { grup: 'Administrasi', kode: 'undangan', nama: 'Undangan & pendaftaran', rute: [['*', /^\/api\/admin\/(undangan|pengaturan)\b/]] },
  { grup: 'Administrasi', kode: 'log_keamanan', nama: 'Log keamanan', keterangan: 'Sesi aktif & catatan masuk semua pengguna.', rute: [['*', /^\/api\/admin\/(sesi|log-masuk)\b/]] },
];

export const kendali = buatKendali({
  katalog: KATALOG, cakupan: ['peran', 'pengguna'],
  baca: () => (db.prepare("SELECT nilai FROM pengaturan WHERE kunci = 'kendali_fitur'").get() as { nilai: string } | undefined)?.nilai,
  tulis: (json) => db.prepare("INSERT INTO pengaturan (kunci, nilai) VALUES ('kendali_fitur', ?) ON CONFLICT(kunci) DO UPDATE SET nilai = excluded.nilai").run(json),
});
