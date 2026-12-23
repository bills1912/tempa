# Gaya voxel untuk visual modul

Satu bahasa visual dengan halaman depan: mesin `src/mendarat/voxel/mesin.ts` (kubus berwarna, AO per sudut), palet `W`, tokoh Bara, Pak Cek, dan Sisik.

## Berkas
- `voxel/dunia.ts`: 10 tempat (`Tema`): padang, gugur, salju, pantai, tambang, gurun, malam, sakura, hutan, senja. Tambang dan gurun punya rel di z 18 sampai 30.
- `voxel/model.ts`: benda dan tokoh. Fungsi pembuat mengembalikan `Group` dengan `userData.tinggi`, opsional `tik(t, sejak, data)` untuk gerak sendiri.
- `voxel/mesin.ts`: panggung. Menerima `Adegan` per langkah dan menggerakkan aktor dari keadaan sekarang ke keadaan baru.
- `voxel/Voxel.tsx`: pembungkus React (`VisualVoxel`), label HTML, keterangan, potret narator.

## Menulis langkah
`s` = `{ tema, kam: { x, y, j }, aktor, tali?, efek?, ket, tag?, sisik?, cek? }`.
- Aktor dikenali lewat `id`. `id` yang sama di langkah berikutnya berarti benda yang sama: ia melompat ke posisi baru. Yang hilang dari daftar akan mengecil. Ubah `rupa` bila modelnya harus diganti.
- `masuk`: `jatuh`, `muncul`, `diam`, atau titik awal `[x, y, z]`. `jalur` = gerakan berurutan (`t` detik mulai, `d` lama, `p`, `k` skala, `r` putar, `h` tinggi lompat).
- Bidang pandang di `j` 140 kira-kira x -66 sampai 66 dan y -12 sampai 60. Di z depan (24) lebarnya tinggal sekitar 55. Keterangan menutup bagian bawah.
- `tali` menghubungkan dua aktor; `lurus` untuk pohon expression.

## Aturan
- Setiap gerakan harus menjelaskan konsepnya (tali pindah = rebinding, lori = garbage collector), bukan hiasan.
- Type punya bentuk sendiri, bukan hanya warna: `str` bertepi pita, `int` bergerigi, `float` bergelombang.
- Teks pada balok adalah kode dan tidak diterjemahkan. Kalimat biasa selalu lewat `label`, `ket`, atau `tag` (HTML) supaya ikut English; tulis langsung dua bahasa dengan `t('indonesia', 'english')`. Nama variable, nilai, dan kode di adegan juga memakai `t(...)`.
- Narasi lisan: lihat `docs/suara-visual.md`.
- Panggung berhenti saat tidak terlihat, menurunkan kualitas di perangkat lambat, dan menjadi gambar diam per langkah bila sangat lambat atau pengguna meminta gerak dikurangi. Jadi keadaan akhir setiap langkah harus terbaca tanpa animasi.

## Menyusun dari data langkah (`voxel/susun.tsx`)
Dipakai semua visual selain pilot. Data langkah (kode, baris, narasi Indonesia, keadaan `s`) ada di `python/isi/*.ts` dan `rust/isi/*.ts`; komponennya memanggil `susun({ judul, daftar, en, nama, khusus?, tema, gambar })`.
- `en[skenario].kata` harus sebanyak langkahnya (di mode dev ada `console.error` bila beda). `nama` memetakan nama dan kalimat Indonesia di dalam kode, monitor, dan teks yang dibungkus `n(...)`; `khusus` menimpanya untuk satu skenario.
- `gambar(s, { n, t, i, sk, lalu })` mengembalikan `{ aktor, tali?, ket?, tag?, kam?, mon?, geser? }`. Monitor dan narator ditambahkan otomatis; `mon: MON` menaikkan monitor ke tiang kecil bila gambar melebar sampai x 30.
- `geser: { label, min, maks, langkah, awal, buat }` membuat penggeser; `buat(v)` mengembalikan aktor untuk nilai itu.
- Benda umum ada di `voxel/benda.ts` (ubin, baris tabel, kartu, batang, papan gambar, stasiun, dan lain-lain), rangkaian siap pakai di `voxel/rangkai.ts` (jalur stasiun, confusion matrix, papan sebar, tabel).
- Cek hasil di bahasa Indonesia dan English, lebar komputer dan HP: teks panjang di English sering menabrak benda di sebelahnya.
- Rust: beri `rust: true` pada `susun` (narator Bara, monitor `cargo run`) dan `visual(isi, undefined, false)`. Bila isi bergantung pada tombol atau penggeser, bungkus `susun` dengan `useMemo` dan kirim `kontrol` serta `kunci` ke `<VisualVoxel>`.

## Visual tanpa langkah
`<PanggungAdegan adegan mood tunjuk />` menampilkan satu adegan yang berubah mengikuti state React (VecHashMap, Iterator, Regresi). `tunjuk = { z, turun, geser, naik }` memberi koordinat jari atau mouse pada bidang `z`; beri `seret: true` pada aktor yang sedang diseret supaya tidak tertinggal. Teks dua bahasa: `const p = usePilih(); p('indonesia', 'english')`.
