# Tempa v2 — bengkel skill coding from scratch

Latihan coding bertier (Tier 1 Fondasi → Tier 5 Riset) untuk Data Science, ML/DL, Computer Vision & Remote Sensing, Pattern Recognition, AI Engineering (MCP, RAG), dan simulasi kontrol. Bahasa: Python 3.14 (Pyodide), JavaScript, R (webR), SQL (SQLite WASM).

**Stack:** React 19 · TypeScript 7 · Vite 8 · Tailwind 4 · motion 14 · React Router 8 · TanStack Query · CodeMirror 6 · Hono 4 (Node 24, type-stripping) · SQLite bawaan Node.

## Fitur
- 33 tantangan + tes otomatis, solusi referensi, petunjuk, standar industri; simulasi Autopilot 5 level
- Skor, Tempa Rating (meluruh bila jarang latihan), sertifikasi tier, tes penempatan, riwayat, kalender aktivitas
- **Perayaan** saat tantangan selesai (Percikan Tempa / Konfeti / Kembang Api / Minimal), rekor pribadi, medali tier — bisa diatur
- Auth lengkap: admin pertama + kode setup, undangan 72 jam, mode pendaftaran, peran admin/mentor/pelajar, 2FA TOTP, sesi aktif & cabut, log masuk, Cloudflare Turnstile
- Halaman Tim (admin/mentor) untuk memantau progres anggota
- Pengingat: notifikasi, file .ics berulang, perintah schtasks/cron, PWA, sesi fokus

## Variabel lingkungan (Railway)
| Nama | Fungsi |
|---|---|
| `DATA_DIR` | Lokasi database (mount volume di `/data`) |
| `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_PRODUKSI` | Pembayaran otomatis di dalam halaman (tanpa client key pembeli dialihkan ke Midtrans); `1` untuk transaksi sungguhan. Tanpa itu mode sandbox, hanya untuk akun admin. Webhook: `/api/bayar/midtrans` |
| `MIDTRANS_SIGNATURE_KEY` | Opsional. Signature Secret Key Midtrans (boleh dua, dipisah koma, saat diganti). Tanpa itu webhook tetap jalan karena status selalu ditanyakan ke Midtrans |
| `RESEND_API_KEY`, `EMAIL_PENGIRIM` | Opsional: bukti bayar dan tautan lupa sandi lewat email |
| `ALAMAT_SITUS` | Alamat lengkap situs untuk tautan email dan pembayaran (bila memakai domain sendiri) |
| `CADANGAN_URL`, `CADANGAN_KUNCI` | Salinan database harian ke luar server. Pemulihan: hentikan layanan, `gunzip` salinannya, simpan sebagai `$DATA_DIR/tempa-v2.db` (hapus `-wal` dan `-shm` lama), jalankan lagi |
| `SETUP_TOKEN` | Kode wajib untuk mendaftar admin pertama |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile (CAPTCHA) |
| `SESSION_SECRET` | (opsional) kunci tanda tangan sesi ≥ 32 karakter |
| `ALAMAT_APLIKASI` | Domain tambahan yang sah, dipisah koma |

## Menjalankan
```bash
npm install
npm run dev     # server :3000 + Vite
npm run build && npm start
```
