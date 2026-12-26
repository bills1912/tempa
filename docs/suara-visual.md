# Suara narator visual modul

Narasi direkam di muka dengan ElevenLabs, jadi tidak bergantung pada suara bawaan browser.

- Naskah lisan: `src/modulvisual/python/ucapan.ts`, kunci `<visual>-<skenario>`, satu pasang `[Indonesia, English]` per langkah. Jumlahnya harus sama dengan jumlah langkah.
- Naskah skema: `src/modulvisual/skema/naskah.ts`, satu sumber untuk teks layar dan suara. Cara baca kode ditulis di dalam `⟨ ⟩` tepat setelahnya dan tidak tampil. Kunci rekamannya `skema-<materi>-<gambar>`, suaranya Maya (Indonesia) dan Jessica (English). Tombol suara muncul sendiri begitu rekaman materinya ada.
- Pemutar: `src/modulvisual/suara.ts`, satu elemen audio untuk semua panggung. Mulut tokoh mengikuti kolom `m` di manifes.
- Keterangan "Suara narator dibuat dengan AI (elevenlabs.io)" di bawah panggung wajib ada.
- Lisensi: rekaman sekarang dibuat dengan paket gratis ElevenLabs, yang tidak mencakup pemakaian komersial. Rekam ulang dengan paket berbayar sebelum Tempa dijual.

| Bahasa | Model | Sisik | Pak Cek |
|---|---|---|---|
| Indonesia | `eleven_v4` | Maya `U3dExJoUNcmTY5H6GMuG` | Ganesh `93hTIgYC2wj4AtGhp6WE` |
| English | `eleven_flash_v2_5` | Jessica `cgSgspJ2msm6clMCkdW9` | Chris `iP95p4xoKVk53GoZ742B` |

## Merekam ulang

1. Gabungkan langkah satu skenario menjadi satu teks, dipisah baris kosong. Satu skenario satu rekaman supaya nadanya menyambung. Langkah Pak Cek (`suaraCek`) dikumpulkan ke berkas `cek`.
2. Rekam di ElevenLabs. v4 memakai 1 kredit per karakter (arahan `[..]` ikut dihitung), flash setengahnya dan tidak mengenal arahan. Paket gratis hanya sanggup satu rekaman sekaligus.
3. Simpan sebagai `<id|en>-<visual>-<skenario>.mp3` atau `<id|en>-cek.mp3` di satu folder, lalu `python3 alat/suara/buat.py <folder>` (butuh `faster-whisper librosa soundfile` dan ffmpeg). Skrip memotong per langkah, memeriksa kata dengan Whisper (angka di kiri: 1 = persis), dan memperbarui manifes.

Menulis naskah: seperti mengobrol ("deh", "nih", "nggak", "aja"), kalimat pendek, simbol ditulis seperti diucapkan. Ganti arahan emosi hanya saat suasananya memang berubah.
