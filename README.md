# Tempa — bengkel skill coding from scratch

Platform latihan coding bertier (Tier 1 Fondasi → Tier 5 Riset) untuk Data Science, ML, Computer Vision/Remote Sensing, Pattern Recognition, AI Engineering (MCP, RAG), dan simulasi kontrol. Bahasa: Python 3.14 (Pyodide), JavaScript, R (webR), SQL (SQLite WASM).

## Fitur
- 33 tantangan dengan kasus industri, tes otomatis, solusi referensi, petunjuk, dan standar penerimaan
- Simulasi Autopilot 5 level (mobil, baterai, sensor bising + latensi, rintangan bergerak)
- Skor (poin tier × rasio lulus² × petunjuk × kualitas lint), Tempa Rating dengan peluruhan kebugaran, sertifikasi tier
- Tes penempatan 15 soal → rekomendasi titik mulai
- Tracking: heatmap, streak, menit ngoding, riwayat
- Pengingat: notifikasi browser, file .ics berulang, perintah schtasks/cron, PWA
- Akun opsional + sinkronisasi progres

## Keamanan
- Kode pengguna berjalan di Web Worker dengan CSP terpisah (tanpa akses ke API aplikasi); R berjalan di iframe sandbox ber-origin opaque
- CSP halaman tanpa `unsafe-inline` script / `unsafe-eval`, frame-ancestors none, HSTS, nosniff, COOP/CORP
- scrypt (N=2^15), sesi token acak 256-bit yang di-hash di DB, cookie `__Host-` HttpOnly SameSite=Lax Secure
- CSRF: header kustom + cek Origin/Sec-Fetch-Site; rate limit per IP; lockout per username+IP
- Validasi skema progres di server (whitelist ID, clamp nilai, buang `__proto__`), batas ukuran body

## Menjalankan
```bash
node --disable-warning=ExperimentalWarning server.js   # Node >= 22.13
```
Variabel lingkungan: `PORT`, `DATA_DIR` (lokasi SQLite, mount volume di sini), `NODE_ENV=production`, `TRUST_PROXY=1` (di belakang proxy Railway), `REGISTRATION=closed`, `REGISTRATION_CODE=<kode undangan>`.

## Verifikasi kurikulum
`npm run verify` menjalankan semua solusi referensi Python/JS/SQL/simulasi terhadap tesnya.
