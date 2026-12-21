# Gaya visual "kurz" (pilot: modul Python "Langkah pertama")

Diadaptasi dari skill `kurzgesagt` di [artemnovitckii/claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills)
(MIT License, Copyright (c) 2026 Artem Novitckii). Gaya ini terinspirasi video sains bergaya vektor datar;
tidak berafiliasi dengan Kurzgesagt dan **tidak boleh** memakai karakter (burung) atau artwork mereka.

Perangkat ada di `src/modulvisual/python/kurz.tsx`; panggung memakai `<PanggungLangkah py kurz …>`.

## Aturan
- **Latar** (`LatarKurz`): gradien vertikal `#140c3f → #0c0830 → #26103f`, kabut ungu lembut, bintang kecil ungu/putih
  yang berkelip (CSS, ringan), beberapa kilau empat sudut, satu planet jauh yang melayang pelan.
- **Benda** (`Benda`): warna dasar datar, bercak/pita lebih gelap, **sisi malam di kiri** (cahaya selalu dari kanan,
  satu arah untuk semua benda), kilau kecil kanan atas, halo blur. Type Python punya palet tetap (`PALET`):
  str hijau berbenua, int emas bercincin, float oranye bergaris.
- **Label** (`Pil`): pil membulat warna cerah, teks putih Poppins 600 (kode memakai mono). Satu **tag pahlawan**
  (pil merah besar dengan ✓) hanya saat payoff.
- **Gerak**: benda masuk satu per satu dengan sedikit overshoot (pegas), payoff mendarat dengan **denyut kecil**
  (`Kamera denyut`), kamera **melayang pelan** dan **zoom ke bagian yang sedang dibahas** (`kam: {x, y, z}` per langkah).
  Gerak sekunder: benda bergoyang/mengambang, partikel `Semburat` saat menyatu/mendarat.
- **Teks**: satu keterangan putih pendek rendah di bingkai (`ket`), kalimat biasa, satu ide per langkah.
  Penjelasan panjang tetap di narasi Sisik di bawah panggung.
- **Output** tampil di `Layar` (monitor melayang): baris bisa dipecah menjadi keping argumen/sep/end.
- Fakta harus benar: angka di panggung dan output dihitung sungguhan.

## Teknis
- Kamera menulis atribut `transform` SVG lewat ref (bukan CSS transform), agar zoom tepat di semua browser.
- Jangan animasikan `x`/`y` motion pada elemen yang juga punya atribut `x`/`y`; bungkus dengan `<g transform>`.

## v2 (2.34.0)
- `LatarKurz` punya `tema` (ungu, toska, malam) dan `kam` (parallax: bokeh jauh 0.18, partikel 0.45). Gambar wajib meneruskan `kam={s.kam}`.
- `DepanKurz`: bokeh buram di depan (parallax 1.5). `Awan`: awan bergerigi dengan tepi magenta.
- `Benda`: gradien radial, terminator lembut + grain di sisi malam, rim light, kilau. `Mata`: mata besar berkedip (karakter orisinal).
- `Cahaya`: starburst untuk simpul. `Neon`: garis tebal bercahaya. `Pil` boleh ber-ekor (`ekor="atas" | "bawah"`).
- Gerak besar pakai `HALUS_K`.

## v3 (2.35.0)
- Latar jauh lebih gelap (hampir hitam ke indigo), medan bintang rapat, siluet tonal organik yang melayang, bokeh dengan blur beragam. `DepanKurz` sekarang juga memberi vignette dan grain di atas seluruh adegan.
- `Benda`: sisi malam hampir hitam (default `malam` 0.92), terminator lembut, rim krem di sisi terang, pita planet berupa sapuan tebal berwarna-warni, kilau berupa lengkung.
- `Cahaya`: starburst besar (inti putih, cincin kuning, 22 sinar runcing beda panjang, bloom, kilau kecil berkedip).
- `Layar`: monitor ilustratif datar dua nada (bukan jendela UI).

## v4 (2.36.0)
- Permukaan planet (`pita`, `bercak`, `benua`) digambar dua kali dan digeser linear sehingga planet tampak berputar pelan. Pita = 22 sapuan + bintik badai, bercak = kawah dengan bayangan sabit dan tepi terang, benua = daratan + awan putih.
- Titik-titik halus (stipple) di garis terminator, cincin tiga lapis.
- Bloom: halo blur besar di `Cahaya`, glow blur di `Neon`. Depth of field: siluet latar diburamkan, bentuk gelap buram di sudut depan.

## v5 (2.37.0): latar terkomposisi
- Latar TIDAK lagi berisi gumpalan acak. Langit gelap bersih + bintang halus, lalu satu elemen besar per tema: `toska` cakrawala planet raksasa dengan atmosfer bercahaya (Cetak), `ungu` raksasa gas bercincin jauh di sudut + pita nebula (Nama, Operator), `malam` jaringan neuron buram (pohon operator). Bokeh sedikit dan buram.
- Teks/ubin pakai `Balok` (balok dua nada dengan bayangan) di atas rel `Neon`; label penjelas sebagai `Pil` ber-ekor di bawah, bukan di dalam balok.

## v6 (2.38.0)
- `Pil` mengukur lebar teks sungguhan (`getComputedTextLength`) dan mengukur ulang saat teks berubah (mis. diterjemahkan ke EN oleh lapisan DOM), jadi teks tidak pernah meluber.
- `LatarKurz` prop `raksasa` ({x,y,r} atau false) untuk menaruh raksasa gas agar tidak menimpa konten. Variasi latar: galaksi spiral jauh, bintang jatuh berkala, sabuk asteroid (toska), wahana kecil melintas, jalur debu gelap di nebula.
- Makhluk bulan: badan polos, mata di tengah, pipi merona, mulut, antena; kristal bersegi dengan glow, dibagi membentuk kipas di atas kepala; sisa jatuh ke mangkuk.

## v7 (2.39.0): empat ciri utama
1. Bentuk berlapis: `Benda` dibangun dari lingkaran datar bertumpuk (gelap, dasar, terang, sorotan) dengan tepi tegas; gradien hanya tipis di atasnya.
2. Kepadatan detail: stasiun print punya sabuk berpaku, pipi, panel surya bersel, orbit dengan dua drone kecil, uap, antena. Objek pendukung digambar berlapis (kapsul punya sisi gelap, sorotan, bayangan).
3. Skala & kedalaman: rangka antena raksasa buram di latar paling depan (`Kamera faktor 1.35`), sebagian keluar bingkai.
4. Gerak sekunder: panel surya miring perlahan dan mengepak saat aktif, piringan berayun, gelombang cincin dari portal, uap mengepul, drone mengorbit, lampu berkedip.
