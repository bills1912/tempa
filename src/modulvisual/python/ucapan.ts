/** Naskah lisan narator per langkah: [Indonesia, English]. Simbol ditulis seperti diucapkan, `type` ditulis `taip`
 * di bahasa Indonesia agar lafalnya benar. Huruf dalam kurung kurawal adalah arahan emosi untuk kalimat sesudahnya
 * (daftar di alat/suara/buat.py). Setelah mengubah, jalankan `python3 alat/suara/buat.py` (docs/suara-visual.md). */
export type Ucapan = [id: string, en: string];

export const UCAPAN: Record<string, Ucapan[]> = {
  'cetak-print': [
    ['{h}Oke, kita mulai dari print, ya! {t}Bayangkan mesin cetak. Apa pun yang kamu masukkan ke tanda kurung, akan muncul di layar. {y}Isi kurung itu, namanya argument.', "{h}Okay, let's start with print! {t}Think of it as a little printing press. Whatever you drop in the parentheses shows up on the screen. {y}And that thing inside? It's called an argument."],
    ['{s}Tuh, lihat! Baloknya lompat ke mesin, dan hasilnya terbang ke layar. {p}Eh, tanda kutipnya ke mana? {t}Memang nggak ikut dicetak. Kutip itu cuma penanda awal dan akhir string.', "{s}There it goes! Into the machine, and out onto the screen. {p}Wait, where did the quotes go? {t}They don't get printed. They just show where the string starts and ends."],
    ['{h}Satu print boleh dikasih banyak argument, asal dipisah koma. {t}Taip-nya juga boleh campur: string, int, float. {s}Lihat, bentuk baloknya beda-beda, kan?', "{h}You can hand print a whole bunch of arguments. Just put commas between them. {t}And feel free to mix types: a string, an int, a float. {s}See? They've all got different shapes!"],
    ['{p}Sekarang, perhatikan layarnya. {t}Di antara tiap argument, print menyelipkan satu spasi. Itu yang kuning. {y}Lalu di ujungnya, pindah baris. Itu yang biru.', "{p}Now, look closely at the screen. {t}Print sneaks a space in between the arguments. Those are the yellow ones. {y}And right at the end, it starts a new line. That's the blue one."],
    ['{k}Ternyata, dua kotak tadi bisa kita ganti, lho! {t}Sep itu pemisahnya. End itu akhirannya.', "{k}And guess what? You can change both of those! {t}Sep is what goes in between. End is what goes at the end."],
    ['{s}Jadinya: a, strip, b, strip, c, tanda seru! {t}Sep dan end ini disebut keyword argument. {h}Namanya kita tulis, supaya yang baca langsung paham.', "{s}So we get: a, dash, b, dash, c, exclamation mark! {t}Sep and end are what we call keyword arguments. {h}You spell out the name, so anyone reading it gets it straight away."],
  ],
  'cetak-escape': [
    ['{t}String itu sebenarnya cuma deretan karakter. {p}Tapi coba lihat balok yang jingga. Bekslesh n, dan bekslesh t. Kelihatannya dua huruf, ya?', "{t}A string is really just a row of characters. {p}But check out the orange blocks. Backslash n, and backslash t. They look like two letters each, don't they?"],
    ['{k}Nah, lihat ini! {t}Bekslesh itu tanda dimulainya escape sequence. {s}Python menempa bekslesh dan huruf sesudahnya, jadi satu karakter khusus!', "{k}Whoa, watch this! {t}A backslash kicks off something called an escape sequence. {s}Python hammers the backslash and the next letter into one special character!"],
    ['{y}Nah, bekslesh en itu artinya, pindah baris!', "{y}Backslash n means: start a new line!"],
    ['{h}Kalau bekslesh te, itu tab. {t}Lompat ke kolom berikutnya.', "{h}And backslash t? That's a tab. It jumps to the next column."],
    ['{s}Begitu dicetak, Dunia langsung turun ke baris kedua! {t}Dan tab-nya memberi jarak sebelum kata oke.', "{s}Print it, and World drops right down to the second line! {t}And the tab leaves a nice gap before OK."],
    ['{t}Ada dua lagi yang sering dipakai. {y}Bekslesh kutip, buat menulis tanda kutip di dalam string. {h}Dan bekslesh dobel, kalau yang kamu mau memang garis miringnya.', "{t}Here are two more you'll use all the time. {y}Backslash quote, when you want a quotation mark inside your string. {h}And a double backslash, when you really do want a backslash."],
  ],
  'cetak-comment': [
    ['{h}Halo! Saya interpreter. {t}Tugas saya membaca programmu dari atas ke bawah, satu baris, demi satu baris. {s}Siap? Ayo, saya turun!', "{h}Hello there! I'm the interpreter. {t}I read your program from top to bottom, one line, at a time. {s}Ready? Down I go!"],
    ['{p}Hmm, baris ini diawali tanda pagar. {t}Berarti ini comment. Catatan untuk manusia, bukan untuk saya. {y}Jadi, saya lewati!', "{p}Hmm, this one starts with a hash sign. {t}So it's a comment. That's a note for you humans, not for me. {y}I'll just skip it!"],
    ['{y}Nah, kalau yang ini baris kode biasa. {s}Saya jalankan, dan papannya menyala hijau!', "{y}Ah, now this is a proper line of code. {s}I run it, and the board lights up green!"],
    ['{t}Comment juga boleh nempel di ujung baris. {y}Kode sebelum tanda pagar, tetap saya jalankan. {h}Sisanya, saya pura-pura nggak lihat.', "{t}A comment can sit at the end of a line, too. {y}Everything before the hash sign, I still run. {h}The rest? I pretend I didn't see it."],
    ['{b}Psst, ini trik para programmer. {t}Taruh tanda pagar di depan sebuah baris, dan baris itu nonaktif sementara. {h}Istilahnya, comment out.', "{b}Psst, here's a trick programmers love. {t}Stick a hash sign in front of a line, and that line is switched off for now. {h}It's called commenting it out."],
    ['{s}Dan hasilnya, empat puluh! {t}Satu tips: comment yang bagus itu menjelaskan kenapa. {h}Bukan mengulang apa yang sudah kelihatan di kodenya.', "{s}And the answer is, forty! {t}One quick tip: a good comment tells you why. {h}Not what. The code already tells you that."],
  ],
  'nama-variable': [
    ['{p}Coba tebak, mana yang dibuat duluan: nama, atau isinya? {k}Ternyata, isinya! {t}Python membuat objek string Sari dulu di memory. Namanya? Belum ada.', "{p}Quick question: what comes first, the name, or the value? {k}It's actually the value! {t}Python makes the string Sari in memory first. Its name? It doesn't have one yet."],
    ['{s}Nah, baru sekarang papan namanya datang, dan diikat ke objek tadi. {t}Jadi, variable itu bukan kotak yang berisi nilai. {y}Variable itu, nama yang menunjuk ke objek.', "{s}And here comes the name tag! It gets tied to that object. {t}So a variable isn't a box with a value inside. {y}It's a name, that points to an object."],
    ['{t}Setiap objek bawa taip-nya sendiri. {h}Enam belas itu int, yang bergerigi. Satu koma lima delapan itu float, yang bergelombang. {p}Papan namanya? Nggak punya taip sama sekali.', "{t}Every object carries its own type. {h}Sixteen is an int, the one with the studs. One point five eight is a float, the wavy one. {p}And the name tag? It has no type at all."],
    ['{t}Waktu kita print nama dan umur, Python menelusuri talinya sampai ketemu objeknya. {s}Lalu nilainya dicetak!', "{t}When we print name and age, Python follows each rope until it finds the object. {s}Then it prints what's there!"],
    ['{p}Nah, yang ini sering bikin kaget. {k}Kakak sama dengan nama itu, nggak menyalin string-nya, lho! {t}Papan kedua diikat ke objek yang sama. {s}Satu objek, dua nama!', "{p}Okay, this one gets almost everybody. {k}Sibling equals name doesn't copy the string! {t}It just ties a second tag to the very same object. {s}One object, two names!"],
  ],
  'nama-ubah': [
    ['{h}Skor sama dengan lima. {t}Artinya, nama skor menunjuk ke objek lima.', "{h}Score equals five. {t}So the name, score, points to the object five."],
    ['{t}Sekarang, skor sama dengan skor tambah tiga. Sisi kanannya dihitung dulu, pakai nilai yang lama. {s}Lahirlah objek baru: delapan!', "{t}Now, score equals score plus three. The right side goes first, using the old value. {s}And out comes a brand new object: eight!"],
    ['{k}Eh, papan skornya pindah ke delapan! {d}Dan si lima? Dia nggak berubah. Cuma, ditinggalkan.', "{k}Oh! The score tag just moved over to eight! {d}And poor old five? It hasn't changed. It's just been, left behind."],
    ['{d}Kalau sebuah objek sudah nggak punya nama, garbage collector datang menjemputnya. {h}Memory-nya jadi lega lagi. Dadah, lima!', "{d}Once an object has no name left, the garbage collector comes to pick it up. {h}And that frees up the memory. Bye bye, five!"],
    ['{t}Kalau bintang sama dengan dua, itu cuma singkatan. Sama saja dengan skor dikali dua. {s}Muncul objek baru, enam belas! Papannya pindah, dan delapan diangkut.', "{t}Star equals two is just shorthand. It's the same as score times two. {s}Up pops a new object, sixteen! The tag moves, and eight gets hauled away."],
    ['{h}Tinggal enam belas yang tersisa. {y}Dan ke situlah skor menunjuk sekarang.', "{h}Only sixteen is left. {y}And that's where score points now."],
  ],
  'nama-fstring': [
    ['{h}Kita punya dua objek nih: sebuah nama, dan sebuah harga.', "{h}So, we've got two objects here: a name, and a price."],
    ['{s}Taruh huruf f di depan kutip, dan, wah, datang keretanya! {t}Itu f-string. Ada gerbong yang sudah berisi teks, {p}dan ada gerbong yang masih kosong.', "{s}Put an f in front of the quotes, and, here comes the train! {t}That's an f-string. One wagon already has its text, {p}and the others are still empty."],
    ['{t}Gerbong pertama minta nilai dari nama. {s}Hop! Bima langsung naik.', "{t}The first wagon asks for the value of name. {s}Hop! In goes Bima."],
    ['{p}Gerbong kedua ada tambahannya: titik dua, dan koma. {t}Itu namanya format spec. {h}Angkanya jadi punya pemisah ribuan. Lebih enak dibaca, kan?', "{p}The second wagon has something extra: a colon, and a comma. {t}That's called a format spec. {h}It splits the number into thousands. Much easier to read, right?"],
    ['{s}Dan jadilah satu string utuh! {t}Di dalam kurung kurawal, kamu bebas menulis expression apa saja. {h}Harga dikali dua? Boleh. Dua angka di belakang koma? Bisa juga.', "{s}And there you have it, one complete string! {t}Inside those curly braces, you can write any expression you like. {h}Price times two? Sure. Two decimal places? No problem."],
  ],
  'nama-tipe': [
    ['{y}Hati-hati, ya! Input dari pengguna itu selalu string. {p}Empat puluh dua ini kelihatannya angka. {k}Padahal string! Kalau langsung ditambah satu, error.', "{y}Careful here! Whatever a user types in is always a string. {p}This forty two looks like a number, doesn't it? {k}But it's a string! Try to add one, and you'll get an error."],
    ['{h}Untungnya, ada gerbang int. {t}String-nya masuk dari sini, {s}dan di sana keluar objek int yang baru! {t}Objek yang lama tetap sama.', "{h}Luckily, there's the int gate. {t}The string goes in over here, {s}and a brand new int comes out over there! {t}The old one stays exactly as it was."],
    ['{s}Nah, sekarang sudah bisa dihitung! {h}Kalau ragu, tanya saja ke function taip. Dia pasti jujur.', "{s}Now we can do some maths with it! {h}And if you're not sure what you've got, just ask the type function. It never lies."],
    ['{y}Stop! Yang ini tidak bisa. {t}A, b, c itu bukan angka. {k}Gerbangnya merah, dan saya tolak! Value error!', "{y}Stop right there! {t}A, b, c is not a number. {k}The gate goes red, and I'm sending it back! Value error!"],
    ['{t}Kalau namanya huruf besar semua, itu tandanya constant. {p}Dikunci sama Python? Nggak juga. {h}Ini semacam janji di antara programmer: tolong, jangan diubah, ya.', "{t}When a name is in all capitals, it's a constant. {p}Does Python lock it? Not really. {h}It's more like a promise between programmers: please, don't touch this one."],
  ],
  'operator-bagi': [
    ['{h}Ada tujuh belas kristal, dan lima teman yang sudah menunggu. {p}Gimana cara membaginya? {s}Python punya tiga jawaban!', "{h}We've got seventeen crystals, and five friends waiting for them. {p}So how do we share them out? {s}Python has three answers!"],
    ['{t}Yang pertama, garis miring biasa. Hasilnya selalu float: tiga koma empat. {p}Tapi, masa kristalnya mau dipotong?', "{t}First, a single slash. That always gives you a float: three point four. {p}But hang on, are we really going to saw a crystal in half?"],
    ['{t}Yang kedua, garis miring dobel. Namanya floor division. {p}Tiap orang dapat berapa yang utuh? {s}Tiga! Lihat tuh, semuanya senang!', "{t}Second, a double slash. That's floor division. {p}How many whole crystals does everyone get? {s}Three! Look at those happy faces!"],
    ['{p}Lho, masih ada dua yang tersisa. {t}Nah, itulah tugas tanda persen. Namanya modulo, dan dia memberi tahu sisanya. {y}Jawabannya, dua.', "{p}Hey, there are two left over. {t}That's what the percent sign is for. It's called modulo, and it tells you the remainder. {y}Which is, two."],
    ['{h}Modulo juga jago mengecek genap atau ganjil. {t}Pasangkan dua-dua, {d}dan, yah, ada satu yang sendirian. {y}Berarti, tujuh belas itu ganjil.', "{h}Modulo is also great for checking odd or even. {t}Pair them up, two by two, {d}and, aww, one's left all alone. {y}So seventeen is odd."],
  ],
  'operator-urutan': [
    ['{t}Kita membacanya dari kiri ke kanan. {k}Tapi Python melihatnya sebagai pohon! {y}Operator yang lebih kuat menggantung lebih dalam, dan dihitung lebih dulu.', "{t}We read this from left to right. {k}But Python sees a tree! {y}The stronger operators hang lower down, and they go first."],
    ['{h}Juaranya adalah pangkat. {s}Empat pangkat dua, jadi enam belas!', "{h}The champion here is the power operator. {s}Four to the power of two, makes sixteen!"],
    ['{t}Berikutnya, perkalian. Tiga kali enam belas, {s}empat puluh delapan! {h}Sama seperti di sekolah: kali dan bagi dulu, baru tambah dan kurang.', "{t}Next up, multiplication. Three times sixteen, {s}forty eight! {h}Just like at school: times and divide first, then plus and minus."],
    ['{t}Terakhir, tinggal dijumlahkan. {s}Dan hasilnya, lima puluh!', "{t}Last one, we just add them up. {s}And the answer is, fifty!"],
    ['{p}Sekarang, apa jadinya kalau kita pakai kurung? {k}Pohonnya berubah! {t}Tanda tambah jadi paling dalam, jadi dia duluan. Hasilnya lima.', "{p}Now, what happens if we add parentheses? {k}The whole tree changes! {t}The plus is at the bottom now, so it goes first. That's five."],
    ['{t}Baru dikali empat, {s}jadi dua puluh! {h}Kalau ragu, pakai kurung saja. Yang membaca kodemu pasti berterima kasih.', "{t}Then times four, {s}and that's twenty! {h}If you're ever unsure, just use parentheses. Whoever reads your code will thank you."],
  ],
  'operator-tipe': [
    ['{s}Selamat datang di bengkel angka! {t}Di sini, dua balok ditempa jadi satu. {y}Int ditambah int, hasilnya tetap int.', "{s}Welcome to the number workshop! {t}In here, two blocks get hammered into one. {y}An int plus an int is still an int."],
    ['{p}Tapi, kalau salah satunya float? {k}Hasilnya ikut jadi float! {t}Python selalu memilih yang lebih umum.', "{p}But what if one of them is a float? {k}Then the result turns into a float too! {t}Python always goes with the more general type."],
    ['{p}Enam dibagi tiga, berapa? {k}Bukan dua, tapi dua koma nol! {t}Garis miring itu selalu menghasilkan float, walaupun hasilnya bulat.', "{p}What's six divided by three? {k}Not two. Two point zero! {t}A single slash always gives you a float, even when it comes out even."],
    ['{h}Enaknya di Python, int itu nggak ada batasnya. {t}Dua pangkat sepuluh? Seribu dua puluh empat. {s}Dua pangkat seratus? Masih tepat juga!', "{h}Here's a lovely thing about Python: ints have no limit. {t}Two to the power of ten? One thousand and twenty four. {s}Two to the power of a hundred? Still spot on!"],
    ['{b}Nah, hati-hati dengan yang satu ini. {t}Float disimpan dalam biner, jadi nilai aslinya sedikit lebih kecil dari yang kamu tulis. {y}Makanya hasilnya dua koma enam tujuh, bukan dua koma enam delapan.', "{b}Now, watch out for this one. {t}Floats are stored in binary, so the real value is a tiny bit smaller than what you typed. {y}That's why you get two point six seven, and not two point six eight."],
    ['{h}Masih banyak function angka lainnya. {t}Ada abs, round, min, max, dan pow. {s}Yuk, dicoba satu-satu!', "{h}And there are plenty more number functions to play with. {t}There's abs, round, min, max, and pow. {s}Go on, give them a try!"],
  ],
};

const CEK: Record<string, number[]> = { 'cetak-comment': [0, 1, 2, 3], 'nama-tipe': [3], 'operator-tipe': [4] };
export const suaraCek = (kunci: string, i: number) => CEK[kunci]?.includes(i) ?? false;
