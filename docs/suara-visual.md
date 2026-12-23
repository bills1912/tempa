# Suara narator visual modul

Narasi direkam di muka, jadi tidak bergantung pada suara bawaan browser.

- Naskah lisan: `src/modulvisual/python/ucapan.ts`, kunci `<visual>-<skenario>`, satu pasang `[Indonesia, English]` per langkah. Jumlahnya harus sama dengan jumlah langkah.
- Penanda emosi di depan tiap potong: `{h}` hangat, `{t}` menjelaskan, `{s}` semangat, `{k}` kaget/geli, `{p}` penasaran, `{y}` yakin, `{b}` berbisik, `{d}` sedih. Tiap potong direkam sendiri dengan arahannya, lalu disambung. Satu paragraf yang direkam sekaligus terdengar datar, jadi ganti penanda minimal dua kali per langkah.
- Model: VoxCPM2 (openbmb, Apache 2.0). Warna suara dikunci lewat `alat/suara/acuan/*.flac` (Sisik dan Pak Cek, Indonesia dan English; dibuat dari deskripsi, bukan meniru orang).
- Pemutar: `src/modulvisual/suara.ts`, satu elemen audio untuk semua panggung. Mulut tokoh mengikuti kolom `m` di manifes.
- Keterangan bahwa suara dibuat dengan AI di bawah panggung tidak boleh dihapus.

## Merekam

1. `pip install faster-whisper soundfile jiwer librosa praat-parselmouth requests`
2. Jalankan `llama-server` dari llama.cpp dengan model `ggml-org/VoxCPM2-GGUF` (`-m VoxCPM2-Q8_0.gguf -mm mmproj-*.gguf --port 8099 -c 2048`).
3. `python3 alat/suara/buat.py`. Hanya naskah yang berubah yang direkam; hasilnya di `public/suara/`, daftarnya di `src/modulvisual/suara-manifes.json`.

Tanpa GPU, tambahan ini membuatnya beberapa kali lebih cepat: terapkan `alat/suara/llama/cepat.patch` (butuh AVX512-VNNI), kecilkan mmproj dengan `kuant.py`, jalankan server dengan `LATEN=/tmp/laten.bin`, dan isi `SUARA_VAE` dengan jalur `audio_vae_v2.py` dari paket `voxcpm`.

Setiap rekaman didengarkan ulang oleh Whisper; angka di kiri log adalah kesalahan kata (0 = persis). Periksa yang di atas 0.2.

Menulis naskah: seperti mengobrol, kalimat pendek, simbol ditulis seperti diucapkan ("backslash n", "tanda pagar"). Istilah yang salah baca ditulis menurut bunyinya ("taip" untuk type).
