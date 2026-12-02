# Catatan untuk asisten AI / pengembang

> **Lisensi:** lihat `LICENSE` (proprietary). Kredit pembuat di kaki halaman (`src/components/Kredit.tsx`) **tidak boleh dihapus atau disembunyikan**.

- Pertahankan **Bahasa Indonesia** untuk nama fungsi/variabel, teks tampilan, dan komentar.
- **Kurikulum** ada di `shared/kurikulum/` (dipakai server untuk validasi dan tampilan). Tantangan baru: tambahkan ke `python.ts` / `lainnya.ts`, sertakan `ref` yang lulus semua tes dan nol catatan lint.
- **Database**: hanya TAMBAHKAN migrasi baru di akhir array `MIGRASI` di `server/db.ts`.
- Server dijalankan langsung dari TypeScript (Node type-stripping): jangan pakai `enum`, `namespace`, atau parameter properties; impor lokal memakai akhiran `.ts`.
- **Mode Cerita** (soal cerita/game, terpisah dari kurikulum bertier): `shared/kurikulum/cerita*.ts`, dibuat dengan `kisah()`; tingkat `kesulitan` 1–4 (Advanced-Easy…Very Hard), skor `POIN_KISAH`, tidak ikut Tempa Rating/sertifikasi. Game papan memakai `viz({"type": "grid", ...})` dari tes Python (lihat `VizGrid` di `src/components/Visual.tsx`).
- **Akademi** (kursus bercerita & interaktif, terpisah dari kurikulum bertier/Mode Cerita): konten di `shared/akademi/` (`tipe.ts` = jenis langkah: cerita, materi, walkthrough, rakit, kuis, celah, jelajah, latihan; daftar kursus di `index.ts`, id pelajaran unik global). Mesin RDF milik sendiri di `shared/rdf/` (parser Turtle, subset SPARQL dengan jejak eksekusi, inferensi RDFS) — hanya mem-parse data, tidak mengeksekusi kode. Pemeriksa latihan `shared/akademi/cek.ts`. Mesin SPARQL mendukung subset **GeoSPARQL** (`shared/rdf/geo.ts`: `geof:distance`, `geof:area`, `geof:sfWithin/sfContains/sfIntersects/sfDisjoint` atas literal WKT POINT/LINESTRING/POLYGON, CRS84 bujur-lintang) — dipakai bab spasial & citra satelit (`rdf-6.ts`, `rdf-7.ts`). Setiap bab ditutup **Uji Bab** (`shared/akademi/uji.ts`, `uji: true`, ≥10 soal; posisi jawaban kuis diacak deterministik — jaga agar jawaban benar tidak selalu opsi terpanjang); skor = benar pada percobaan pertama, skor terbaik disimpan lokal (`src/lib/uji.ts`). UI di `src/akademi/` + `src/pages/Akademi.tsx`/`Pelajaran.tsx`; progres di `Progres.akademi` (`{l, s}`). Setelah menambah/mengubah konten WAJIB `npm run test:akademi` (solusi harus lulus, kode awal tidak boleh lulus).
- **Adegan 3D** (React Three Fiber, chunk lazy `adegan`) tampil untuk SEMUA misi Mode Cerita. Bengkel & lineup memakai field `adegan`; misi lain dikonfigurasi di `src/adegan/misi.ts` (`ADEGAN_MISI`: diorama, mode, tahap kode berupa regex). Misi cerita baru WAJIB ditambahkan di sana, lalu cek `node --experimental-strip-types` bahwa semua tahap terpenuhi ref & tidak oleh starter. Kode pengguna hanya dibaca regex (komentar dibuang lewat `tanpaKomentar`), tidak pernah dieksekusi. Hook `useFrame` hanya boleh di komponen di dalam `<Panggung>`. Realisme mengikuti skill r3f-realistic-scenes: satu tone mapping (AgX di composer, renderer `NoToneMapping`), IBL dari HDRI CC0 lokal `public/hdri/*.exr` (prop `hdri` di `<Panggung>`), tanpa `ambientLight`; tekstur PBR prosedural `src/adegan/tekstur.ts` mengembalikan `{map, normalMap, roughnessMap}` (sebarkan ke material); karakter manusia = `Tubuh` + `animasiRangka` di `alat.tsx`. Jangan `setState` atau membuat Vector3/geometri di dalam `useFrame` — mutasi ref, gerak halus pakai `damp`/`maath/easing`.
- **Tema**: warna aksen pakai token `aksen-*`, permukaan kartu `bg-permukaan` (jangan `bg-white`), netral `stone-*` otomatis dibalik di mode gelap. Area yang selalu gelap (blok kode, hero) beri kelas `permukaan-gelap`. Palet baru: `src/index.css` + `src/lib/tema.ts` + `public/tema-awal.js`.
- **Perayaan** (animasi saat tantangan selesai): atur di `src/perayaan/konfigurasi.ts`; panggil `useRayakan()` dari komponen mana pun; mesin partikel di `src/perayaan/partikel.ts`.
- Setelah perubahan jalankan `npm run build` sebelum commit. Railway otomatis deploy dari cabang `main` (Dockerfile).

Master Admin (`server/routes/master.ts`, repo `bills1912/master-admin-apps`):
- `/api/master/*` dipanggil server Master Admin, ditandatangani HMAC-SHA256 dengan `MASTER_API_SECRET` (+ waktu ±5 menit, nonce sekali pakai). Kosong = mati (503). Dipasang SEBELUM `wajibLogin`.
- Tempa tidak memakai satker (`multiSatker: false`). Rute: `info` (+`fitur`), `statistik`, `pengguna` (GET; POST = undangan), `pengguna/:id` (PATCH peran/aktif/resetPassword), `undangan/batal`, `pengaturan` (GET skema formulir / PATCH `{nilai}`), `log-masuk`, `sesi` + `sesi/cabut`, `sso`.
- SSO membuka SATU akun nyata (bawaan admin aktif pertama); `sesi.lewat` = nama pengelola → ganti sandi & 2 langkah ditolak, pita "Dibuka dari Master Admin" tampil. Tindakan Master Admin dicatat di `log_masuk` (Tempa tidak punya tabel riwayat).
- Pengaturan baru yang ingin diatur dari Master Admin: tambahkan isian di `GET /master/pengaturan` dan validasinya di `PATCH /master/pengaturan`.

Keamanan:
- **Lupa akun admin**: isi variabel Railway `PULIHKAN_ADMIN` (kata sandi baru, ≥12 karakter) → saat start kata sandi admin pertama diganti sekali dan username-nya tercetak di log (`server/pemulihan.ts`). Hapus variabelnya setelah masuk.
- Kode pengguna hanya boleh berjalan di `public/runner/*` (worker, CSP sendiri tanpa akses API) atau `public/r-sandbox.html` (iframe sandbox origin opaque). Jangan pernah `eval` di halaman utama; CSP halaman tidak mengizinkan `unsafe-eval`.
- Mengubah skrip inline `r-sandbox.html` otomatis memperbarui hash CSP saat server start.
- Rute yang mengubah sandi/peran/status pengguna wajib memanggil `cabutSemuaSesi(id)`.
- Semua kiriman progres divalidasi `bersihkan()` di `shared/progres.ts` — field baru wajib ditambahkan di sana.
- POST/PUT/DELETE harus JSON dan berasal dari halaman sendiri (cek Origin di `server/index.ts`). Domain baru → `ALAMAT_APLIKASI`.
- Uji serangan hanya di server lokal (`DATA_DIR` sementara), jangan ke production.

- **Versi**: ubah `"version"` di `package.json` → chip di kaki halaman (`src/components/ChipVersi.tsx`) dan `versi` di `/api/master/info` (Master Admin). Naikkan setiap rilis yang terlihat pengguna.
