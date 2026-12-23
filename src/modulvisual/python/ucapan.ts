/** Naskah lisan narator per langkah: [Indonesia, English]. Kata dalam kurung siku adalah arahan untuk ElevenLabs v4,
 * tidak ikut dibacakan. Setelah mengubah, rekam ulang adegannya (docs/suara-visual.md). */
export type Ucapan = [id: string, en: string];

export const UCAPAN: Record<string, Ucapan[]> = {
  'cetak-print': [
    ['[warmly] Oke, kita mulai dari print, ya. Anggap aja ini mesin cetak. Apa pun yang kamu taruh di dalam kurung, muncul di layar. Isinya itu namanya argument.', "Okay, let's start with print! It's a little printing press. Whatever you drop in the parentheses shows up on the screen. And that thing inside? It's called an argument."],
    ['[excited] Tuh, lihat! Masuk ke mesin, terus terbang ke layar. [curious] Lho, tanda kutipnya ke mana? Emang nggak ikut dicetak, itu cuma penanda awal dan akhir string.', "There it goes! Into the machine, and out onto the screen. Wait, where did the quotes go? They don't get printed. They just show where the string starts and ends."],
    ['Satu print boleh diisi banyak argument, asal dipisah koma. Type-nya boleh campur: string, int, float. Bentuknya beda, kan?', "You can hand print a bunch of arguments, with commas between them. Mix the types, too: a string, an int, a float. See? They've all got different shapes!"],
    ['Sekarang lihat layarnya. Di antara argument, ada spasi. Itu yang kuning. Terus di ujungnya pindah baris. Itu yang biru.', "Now, look closely at the screen. Print sneaks a space in between the arguments. That's the yellow one. And right at the end, it starts a new line. That's the blue one."],
    ['[surprised] Eh, ternyata dua-duanya bisa diganti, lho! Sep itu pemisahnya, end itu akhirannya.', "And guess what? You can change both of those! Sep is what goes in between. End is what goes at the end."],
    ['[happy] Jadinya: a, strip, b, strip, c, tanda seru! Ini namanya keyword argument. Ditulis namanya, biar yang baca langsung paham.', "So we get: a, dash, b, dash, c, exclamation mark! Sep and end are what we call keyword arguments. You spell out the name, so it's easy to read."],
  ],
  'cetak-escape': [
    ['String itu sebenarnya cuma deretan karakter. [curious] Tapi coba lihat balok yang jingga. Backslash n, sama backslash t. Kelihatannya dua huruf, ya?', "A string is really just a row of characters. But check out the orange blocks. Backslash n, and backslash t. They look like two letters each, don't they?"],
    ['[excited] Nah, lihat nih! Backslash itu tanda mulainya escape sequence. Sama Python, dia ditempa bareng huruf sesudahnya, jadi satu karakter khusus!', "Whoa, watch this! A backslash kicks off an escape sequence. Python hammers the backslash and the next letter into one special character!"],
    ['Backslash n itu artinya: pindah baris.', "Backslash n means: start a new line!"],
    ['Kalau backslash t, itu tab. Lompat ke kolom berikutnya.', "And backslash t? That's a tab. It jumps to the next column."],
    ['[happy] Begitu dicetak, Dunia langsung turun ke baris kedua! Terus tab-nya ngasih jarak sebelum kata oke.', "Print it, and World drops right down to the second line! And the tab leaves a nice gap before OK."],
    ['Ada dua lagi yang sering dipakai. Backslash kutip, buat nulis tanda kutip di dalam string. Sama backslash dobel, kalau butuh garis miringnya.', "Here are two more you'll use all the time. Backslash quote, for a quotation mark inside your string. And a double backslash, when you really want a backslash."],
  ],
  'cetak-comment': [
    ['[warmly] Halo! Saya interpreter. Saya baca programmu dari atas ke bawah, baris demi baris. [excited] Siap? Saya turun, ya!', "Hello there! I'm the interpreter. I read your program top to bottom, line by line. Ready? Down I go!"],
    ['[curious] Hmm, yang ini diawali tanda pagar. Oh, comment. Catatan buat manusia, bukan buat saya. Lewat!', "Hmm, this one starts with a hash sign. So it's a comment. A note for humans, not for me. I'll just skip it!"],
    ['Nah, kalau ini baris kode beneran. [happy] Saya jalankan, dan... hijau!', "Ah, now this is a proper line of code. I run it, and the board lights up green!"],
    ['Comment juga boleh nempel di ujung baris. Kode sebelum tanda pagar tetap saya jalankan. [mischievously] Sisanya? Saya pura-pura nggak lihat.', "A comment can sit at the end of a line, too. Everything before the hash sign, I still run. The rest? I pretend I didn't see it."],
    ['[whispers] Psst, ada trik nih. [warmly] Taruh tanda pagar di depan satu baris, dan baris itu nonaktif dulu. Istilahnya, comment out.', "Psst, here's a trick programmers love. Stick a hash sign in front of a line, and it's switched off for now. It's called commenting it out."],
    ['[happy] Hasilnya, 40! Satu tips: comment yang bagus itu ngejelasin kenapa. Bukan ngulang apa yang udah kelihatan di kodenya.', "And the answer is, forty! One quick tip: a good comment tells you why. Not what. The code already tells you that."],
  ],
  'nama-variable': [
    ['[curious] Coba tebak deh, yang dibuat duluan itu namanya, atau isinya? [surprised] Ternyata isinya! Python bikin dulu string Sari di memory. Namanya? Belum ada.', "Quick question: what comes first, the name, or the value? It's the value! Python makes the string Sari in memory first. Its name? It doesn't have one yet."],
    ['[excited] Nah, baru deh papan namanya datang, terus diikat ke objek tadi. [warmly] Jadi variable itu bukan kotak yang ada isinya, ya. Variable itu nama, yang menunjuk ke objek.', "And here comes the name tag! It gets tied to that object. A variable isn't a box with a value inside. It's a name, that points to an object."],
    ['Setiap objek bawa type-nya sendiri. Yang bergerigi ini 16, int. Yang bergelombang, 1,58, itu float. [curious] Kalau papan namanya? Nggak punya type sama sekali.', "Every object carries its own type. Sixteen is an int, the one with the studs. One point five eight is a float, the wavy one. And the name tag? It has no type at all."],
    ['Pas kita print nama sama umur, Python tinggal ngikutin talinya sampai ketemu objeknya. [happy] Terus, dicetak deh!', "When we print name and age, Python follows each rope until it finds the object. Then it prints what's there!"],
    ['[mischievously] Nah, yang ini suka bikin kaget. Kakak sama dengan nama, itu nggak menyalin string-nya, lho! Papan kedua cuma diikat ke objek yang sama. [laughs softly] Satu objek, dua nama.', "Okay, this one gets almost everybody. Sibling equals name doesn't copy the string! It just ties a second tag to the same object. One object, two names!"],
  ],
  'nama-ubah': [
    ['Skor sama dengan 5. Artinya, nama skor menunjuk ke objek 5.', "Score equals five. So the name, score, points to the object five."],
    ['Sekarang, skor sama dengan skor tambah 3. Yang kanan dihitung dulu, pakai nilai lama. [excited] Lahir deh objek baru: 8!', "Now, score equals score plus three. The right side goes first, using the old value. Out comes a new object: eight!"],
    ['[surprised] Eh, papannya pindah ke 8! [sad] Terus si lima gimana? Dia nggak berubah, kok. Cuma... ditinggal.', "Oh! The score tag just moved over to eight! And poor old five? It hasn't changed. It's just been, left behind."],
    ['Kalau objek udah nggak punya nama, garbage collector datang menjemput. Memory-nya jadi lega lagi. [laughs softly] Dadah, lima!', "Once an object has no name left, the garbage collector comes to pick it up. And that frees up the memory. Bye bye, five!"],
    ['Kalau bintang sama dengan 2, itu cuma singkatan dari skor dikali 2. [excited] Muncul objek baru, 16! Papannya pindah, delapannya diangkut.', "Star equals two is just shorthand. It's the same as score times two. A new object, sixteen! The tag moves, and eight gets hauled away."],
    ['Tinggal 16 yang tersisa. Ke situlah skor menunjuk sekarang.', "Only sixteen is left. And that's where score points now."],
  ],
  'nama-fstring': [
    ['[warmly] Kita punya dua objek nih: nama, sama harga.', "So, we've got two objects here: a name, and a price."],
    ['Taruh huruf f di depan kutip, terus... [excited] wah, keretanya datang! Ini f-string. Ada gerbong yang udah ada teksnya, ada yang masih kosong.', "Put an f in front of the quotes, and, here comes the train! That's an f-string. One wagon already has its text, and the others are still empty."],
    ['Gerbong pertama minta nilai dari nama. [happy] Hop! Bima naik.', "The first wagon asks for the value of name. Hop! In goes Bima."],
    ['[curious] Gerbong kedua ada tambahannya: titik dua, sama koma. Itu namanya format spec. Angkanya jadi punya pemisah ribuan. Lebih enak dibaca, kan?', "The second wagon has something extra: a colon, and a comma. That's called a format spec. It splits up the thousands. Much easier to read, right?"],
    ['[happy] Jadi deh, satu string utuh! Di dalam kurung kurawal, kamu bebas nulis expression apa aja. Harga dikali 2? Boleh. Dua angka di belakang koma? Bisa juga.', "And there it is, one complete string! Inside those curly braces, you can write any expression. Price times two? Sure. Two decimal places? No problem."],
  ],
  'nama-tipe': [
    ['[cautiously] Hati-hati, ya. Input dari pengguna itu selalu string. 42 ini kelihatannya angka, [surprised] padahal string! Kalau langsung ditambah 1, error.', "Careful here! Whatever a user types in is always a string. This forty two looks like a number, doesn't it? But it's a string! Try to add one, and you'll get an error."],
    ['Untungnya ada gerbang int. String-nya masuk dari sini, [happy] dan di sana keluar int baru! Yang lama tetap sama.', "Luckily, there's the int gate. The string goes in over here, and a brand new int comes out over there! The old one stays as it was."],
    ['Nah, sekarang bisa dihitung. Kalau ragu, tanya aja ke function type. [laughs softly] Dia pasti jujur.', "Now we can do some maths with it! Not sure what you've got? Just ask the type function. It never lies."],
    ['[shouting] Stop! Maaf, yang ini nggak bisa. A, b, c itu bukan angka. Jadi saya tolak: value error!', "Stop right there! A, b, c is not a number. The gate goes red, and I'm sending it back! Value error!"],
    ['Kalau namanya huruf besar semua, itu tandanya constant. [curious] Dikunci sama Python? Nggak juga. Ini semacam janji antar programmer: tolong jangan diubah, ya.', "When a name is in all capitals, it's a constant. Does Python lock it? Not really. It's a promise between programmers: please, don't touch this one."],
  ],
  'operator-bagi': [
    ['[warmly] Ada 17 kristal, sama 5 teman yang udah nungguin. [curious] Gimana baginya, ya? Python punya tiga jawaban!', "We've got seventeen crystals, and five friends waiting for them. How do we share them? Python has three answers!"],
    ['Yang pertama, garis miring biasa. Hasilnya selalu float: 3,4. [laughs softly] Tapi masa kristalnya mau dipotong?', "First, a single slash. That always gives you a float: three point four. But hang on, are we really sawing a crystal in half?"],
    ['Yang kedua, garis miring dobel. Namanya floor division. Tiap orang dapat berapa yang utuh? [excited] Tiga! Tuh, senang semua!', "Second, a double slash. That's floor division. How many whole crystals does everyone get? Three! Look at those happy faces!"],
    ['[curious] Lho, masih sisa dua. Nah, itu tugasnya tanda persen. Namanya modulo, dia ngasih tahu sisanya. Jawabannya, 2.', "Hey, there are two left over. That's what the percent sign is for. It's called modulo, and it tells you the remainder. Which is, two."],
    ['Modulo juga jago ngecek genap atau ganjil. Pasangin dua-dua, [sad] yah, ada satu yang sendirian. Berarti 17 itu ganjil.', "Modulo is also great for checking odd or even. Pair them up, two by two, and, aww, one's left all alone. So seventeen is odd."],
  ],
  'operator-urutan': [
    ['Kita bacanya dari kiri ke kanan. [surprised] Tapi Python lihatnya sebagai pohon! Yang lebih kuat ada di bawah, dihitung duluan.', "We read this from left to right. But Python sees a tree! The stronger operators hang lower, and go first."],
    ['Juaranya, pangkat. [excited] 4 pangkat 2, jadi 16!', "The champion? The power operator. Four to the power of two, makes sixteen!"],
    ['Habis itu, perkalian. 3 kali 16, 48. Sama kayak di sekolah: kali bagi dulu, baru tambah kurang.', "Next up, multiplication. Three times sixteen, forty eight! Just like at school: times and divide come first."],
    ['Terakhir, tinggal dijumlah. [happy] Hasilnya, 50!', "Last, we just add them up. And we get, fifty!"],
    ['[curious] Sekarang, gimana kalau pakai kurung? [surprised] Pohonnya berubah! Tanda tambahnya jadi paling bawah, jadi dia duluan. Hasilnya 5.', "Now, what happens if we add parentheses? The whole tree changes! Now the plus goes first. That's five."],
    ['Baru dikali 4, jadi 20! Kalau ragu, pakai kurung aja. Yang baca kodemu pasti berterima kasih.', "Then times four, and that's twenty! Not sure? Just use parentheses. Whoever reads your code will thank you."],
  ],
  'operator-tipe': [
    ['[excited] Selamat datang di bengkel angka! Di sini, dua balok ditempa jadi satu. Int tambah int, hasilnya tetap int.', "Welcome to the number workshop! Two blocks get hammered into one. An int plus an int is still an int."],
    ['[curious] Tapi kalau salah satunya float? [surprised] Hasilnya ikut jadi float! Python selalu pilih yang lebih umum.', "But what if one of them is a float? Then the result turns into a float too! Python always goes with the more general type."],
    ['6 dibagi 3, berapa? Bukan 2, tapi 2,0! Garis miring itu selalu ngasih float, walaupun hasilnya bulat.', "What's six divided by three? Not two. Two point zero! A single slash always gives you a float, even when it comes out even."],
    ['Enaknya di Python, int nggak ada batasnya. 2 pangkat 10? 1024. [excited] 2 pangkat 100? Masih tepat juga!', "Here's a lovely thing about Python: ints have no limit. Two to the power of ten? One thousand and twenty four. Two to the power of a hundred? Still spot on!"],
    ['[cautiously] Nah, hati-hati sama yang ini. Float disimpan dalam biner, jadi nilainya sedikit lebih kecil dari yang ditulis. Makanya hasilnya 2,67, bukan 2,68.', "Now, watch out for this one. Floats are stored in binary, so the real value is a tiny bit smaller. So you get two point six seven, not two point six eight."],
    ['Masih banyak function angka lain. Ada abs, round, min, max, sama pow. [excited] Yuk, cobain satu-satu!', "There are plenty more number functions. Like abs, round, min, max, and pow. Go on, give them a try!"],
  ],
};

const CEK: Record<string, number[]> = { 'cetak-comment': [0, 1, 2, 3], 'nama-tipe': [3], 'operator-tipe': [4] };
export const suaraCek = (kunci: string, i: number) => CEK[kunci]?.includes(i) ?? false;
