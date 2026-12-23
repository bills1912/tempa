# Suara narator visual modul

Narasi direkam di muka, jadi tidak bergantung pada suara bawaan browser.

- Naskah lisan: `src/modulvisual/python/ucapan.ts`, kunci `<visual>-<skenario>`, satu pasang `[Indonesia, English]` per langkah. Jumlahnya harus sama dengan jumlah langkah.
- Rekam: `pip install supertonic faster-whisper soundfile jiwer librosa`, lalu `python3 alat/suara/buat.py`. Hanya naskah yang berubah yang direkam. Hasil di `public/suara/`, daftar di `src/modulvisual/suara-manifes.json`.
- Setiap rekaman didengarkan ulang oleh Whisper; angka di kiri log adalah kesalahan kata (0 = persis). Periksa yang di atas 0.25.
- Suara: Sisik F1, Pak Cek M5. Pemutar: `src/modulvisual/suara.ts`, satu elemen audio untuk semua panggung. Mulut tokoh mengikuti kolom `m` di manifes.
- Model Supertonic 3 berlisensi OpenRAIL-M: hasil boleh dipakai, tetapi keterangan bahwa suara dibuat dengan AI di bawah panggung tidak boleh dihapus.

Menulis naskah: seperti orang menjelaskan, kalimat pendek, simbol ditulis seperti diucapkan ("backslash n", "tanda pagar").
