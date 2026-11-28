# Catatan untuk asisten AI / pengembang

> **Lisensi:** lihat `LICENSE` (proprietary). Kredit pembuat di kaki halaman (`src/components/Kredit.tsx`) **tidak boleh dihapus atau disembunyikan**.

- Pertahankan **Bahasa Indonesia** untuk nama fungsi/variabel, teks tampilan, dan komentar.
- **Kurikulum** ada di `shared/kurikulum/` (dipakai server untuk validasi dan tampilan). Tantangan baru: tambahkan ke `python.ts` / `lainnya.ts`, sertakan `ref` yang lulus semua tes dan nol catatan lint.
- **Database**: hanya TAMBAHKAN migrasi baru di akhir array `MIGRASI` di `server/db.ts`.
- Server dijalankan langsung dari TypeScript (Node type-stripping): jangan pakai `enum`, `namespace`, atau parameter properties; impor lokal memakai akhiran `.ts`.
- **Perayaan** (animasi saat tantangan selesai): atur di `src/perayaan/konfigurasi.ts`; panggil `useRayakan()` dari komponen mana pun; mesin partikel di `src/perayaan/partikel.ts`.
- Setelah perubahan jalankan `npm run build` sebelum commit. Railway otomatis deploy dari cabang `main` (Dockerfile).

Keamanan:
- Kode pengguna hanya boleh berjalan di `public/runner/*` (worker, CSP sendiri tanpa akses API) atau `public/r-sandbox.html` (iframe sandbox origin opaque). Jangan pernah `eval` di halaman utama; CSP halaman tidak mengizinkan `unsafe-eval`.
- Mengubah skrip inline `r-sandbox.html` otomatis memperbarui hash CSP saat server start.
- Rute yang mengubah sandi/peran/status pengguna wajib memanggil `cabutSemuaSesi(id)`.
- Semua kiriman progres divalidasi `bersihkan()` di `shared/progres.ts` — field baru wajib ditambahkan di sana.
- POST/PUT/DELETE harus JSON dan berasal dari halaman sendiri (cek Origin di `server/index.ts`). Domain baru → `ALAMAT_APLIKASI`.
- Uji serangan hanya di server lokal (`DATA_DIR` sementara), jangan ke production.
