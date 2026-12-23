/** Naskah lisan narator per langkah: [Indonesia, English]. Simbol ditulis seperti diucapkan, dan `type` ditulis `taip` di bahasa Indonesia agar lafalnya benar.
 * Setelah mengubah, jalankan `python3 alat/suara/buat.py` (lihat docs/suara-visual.md). */
export type Ucapan = [id: string, en: string];

export const UCAPAN: Record<string, Ucapan[]> = {
  'cetak-print': [
    ['Oke, kita mulai dari print. Bayangkan sebuah mesin cetak: apa pun yang kamu masukkan ke dalam tanda kurung, akan muncul di layar. Isi kurung itu namanya argument. Argument pertama kita, satu string.', "Okay, let's start with print. Think of it as a printing press: whatever you put inside the parentheses shows up on the screen. That's called an argument. Our first argument is a single string."],
    ['Nah, baloknya melompat ke mesin, mesinnya bekerja, dan hasilnya terbang ke layar. Perhatikan, tanda kutipnya tidak ikut tercetak. Kutip cuma penanda, di mana string mulai dan di mana berakhir.', "The block hops into the machine, the machine does its thing, and the result flies to the screen. Notice that the quotes aren't printed. They only mark where the string begins and ends."],
    ['Satu print boleh menerima banyak argument, asal dipisah koma. Dan taip-nya boleh campur: ada string, ada int, ada float. Lihat, bentuk baloknya juga beda-beda.', "One print can take several arguments, as long as you separate them with commas. And you can mix types: a string, an int, a float. See how each block has its own shape?"],
    ['Coba lihat layarnya. Di antara setiap argument, print menyisipkan satu spasi. Itu kotak yang kuning. Dan di ujungnya ada pindah baris, yang biru.', "Take a look at the screen. Between the arguments, print slips in a single space. Those are the yellow boxes. And at the very end there's a new line, the blue one."],
    ['Dua kotak tadi ternyata bisa kita ganti, lho. Sep mengatur pemisah di antara argument, dan end mengatur akhiran barisnya.', "It turns out you can change both of those boxes. Sep controls what goes between the arguments, and end controls how the line finishes."],
    ['Jadinya: a, strip, b, strip, c, tanda seru, lalu pindah baris. Sep dan end ini disebut keyword argument. Kita tulis namanya, supaya maksudnya langsung jelas.', "And there it is: a dash b dash c, exclamation mark, then a new line. Sep and end are called keyword arguments. We write out their names, so the meaning is clear right away."],
  ],
  'cetak-escape': [
    ['String itu sebenarnya deretan karakter. Di kode ini ada backslash n, dan backslash t. Sekilas, masing-masing kelihatan seperti dua huruf, ya. Itu balok yang jingga.', "A string is really just a sequence of characters. In this code there's a backslash n, and a backslash t. At first glance, each one looks like two letters. Those are the orange blocks."],
    ['Tapi lihat ini! Backslash memulai yang namanya escape sequence. Python menempa backslash dan huruf sesudahnya, jadi satu karakter khusus.', "But watch this! A backslash starts what we call an escape sequence. Python forges the backslash and the letter after it into one special character."],
    ['Backslash n artinya pindah baris, atau newline.', "Backslash n means: start a new line."],
    ['Kalau backslash t, itu tab: loncat ke kolom berikutnya.', "And backslash t is a tab. It jumps ahead to the next column."],
    ['Begitu dicetak, newline membuat Dunia turun ke baris kedua, dan karakter tab memberi jarak sebelum kata oke.', "When it's printed, the newline drops World down to the second line, and the tab leaves a gap before OK."],
    ['Masih ada dua lagi yang sering dipakai. Backslash kutip, untuk menulis tanda kutip di dalam string. Dan backslash dobel, kalau kamu memang butuh garis miring terbaliknya.', "Two more you'll use a lot. Backslash quote, for a quotation mark inside a string. And a double backslash, for when you actually need the backslash itself."],
  ],
  'cetak-comment': [
    ['Halo, saya interpreter. Tugas saya membaca program dari atas ke bawah, satu baris setiap kali. Saya turuni tangga ini, dan saya baca satu per satu.', "Hello, I'm the interpreter. My job is to read your program from top to bottom, one line at a time. I'll climb down this ladder and read them one by one."],
    ['Baris yang diawali tanda pagar adalah comment. Itu catatan untuk manusia, bukan untuk saya. Jadi, saya lewati saja.', "A line that starts with a hash sign is a comment. It's a note for humans, not for me. So I simply skip it."],
    ['Panjang sama dengan delapan. Nah, ini baris kode biasa, saya jalankan. Papannya menyala hijau.', "Length equals eight. Now this is a normal line of code, so I run it. The board lights up green."],
    ['Comment juga boleh ditaruh di akhir baris. Kode sebelum tanda pagar tetap saya jalankan, sisanya saya abaikan.', "You can also put a comment at the end of a line. I still run the code before the hash sign, and I ignore the rest."],
    ['Ini trik yang sering dipakai programmer: taruh tanda pagar di depan sebuah baris, dan baris itu nonaktif untuk sementara. Istilahnya, comment out.', "Here's a trick programmers use all the time: put a hash sign in front of a line, and that line is switched off for now. We say it's been commented out."],
    ['Baris terakhir mencetak empat puluh. Satu pesan dari saya: comment yang baik menjelaskan kenapa, bukan mengulang apa yang sudah jelas dari kodenya.', "The last line prints forty. One piece of advice: a good comment explains why. It doesn't repeat what the code already makes obvious."],
  ],
  'nama-variable': [
    ['Banyak yang mengira nama dibuat duluan. Padahal, sisi kanan tanda sama dengan dijalankan lebih dulu. Python membuat objek string Sari di memory, dan saat ini belum ada nama apa pun.', "Many people think the name comes first. Actually, the right side of the equals sign runs first. Python creates the string object, Sari, in memory. And at this point, it has no name at all."],
    ['Baru setelah itu papan nama datang, dan talinya diikat ke objek tadi. Jadi di Python, variable itu nama yang menunjuk ke objek, bukan kotak yang berisi nilai.', "Only then does the name tag arrive, and its rope is tied to that object. So in Python, a variable is a name that points to an object. It isn't a box holding a value."],
    ['Setiap objek membawa taip-nya sendiri. Enam belas itu int, baloknya bergerigi. Satu koma lima delapan itu float, baloknya bergelombang. Papan namanya sendiri? Tidak punya taip.', "Every object carries its own type. Sixteen is an int, the block with studs. One point five eight is a float, the wavy one. And the name tag itself? It has no type."],
    ['Waktu kita print nama dan umur, Python mengikuti talinya sampai ke objek, lalu mencetak nilainya.', "When we print name and age, Python follows each rope to its object, and then prints the value."],
    ['Nah, ini yang sering mengejutkan. Kakak sama dengan nama itu tidak menyalin string-nya. Papan kedua diikat ke objek yang sama. Satu objek, dua nama.', "Now this one surprises a lot of people. Sibling equals name does not copy the string. The second tag is tied to the very same object. One object, two names."],
  ],
  'nama-ubah': [
    ['Skor sama dengan lima. Artinya, nama skor menunjuk ke objek lima.', "Score equals five. That means the name score points to the object five."],
    ['Sekarang, skor sama dengan skor tambah tiga. Sisi kanannya dihitung dulu dari nilai yang lama, dan hasilnya objek baru: delapan.', "Now, score equals score plus three. The right side is worked out first, using the old value, and the result is a brand new object: eight."],
    ['Lalu papan skor pindah ke delapan. Objek lima tidak berubah sama sekali. Dia cuma, ditinggalkan.', "Then the score tag moves over to eight. The five hasn't changed at all. It's just been left behind."],
    ['Dan objek yang sudah tidak punya nama akan diangkut oleh garbage collector, supaya memory-nya kosong lagi. Dadah, lima!', "And an object with no name left gets picked up by the garbage collector, to free the memory. Bye bye, five!"],
    ['Skor, bintang sama dengan, dua. Ini cuma singkatan dari skor sama dengan skor kali dua. Kejadiannya sama: objek baru enam belas, papannya pindah, dan delapan diangkut.', "Score, star equals, two. That's just short for score equals score times two. The same thing happens: a new object, sixteen, the tag moves, and eight gets taken away."],
    ['Yang tersisa tinggal enam belas, dan ke situlah skor menunjuk sekarang.', "All that's left is sixteen, and that's where score points now."],
  ],
  'nama-fstring': [
    ['Kita punya dua objek: sebuah nama, dan sebuah harga.', "We have two objects: a name, and a price."],
    ['Taruh huruf f di depan tanda kutip, dan jadilah f-string. Bayangkan kereta: ada gerbong berisi teks, dan ada gerbong kurung kurawal yang masih kosong.', "Put the letter f in front of the quotes, and you get an f-string. Picture a train: one wagon carries the text, and the wagons with curly braces are still empty."],
    ['Gerbong pertama: Python mencari nilai dari nama, lalu memuat Bima ke dalamnya.', "First wagon: Python looks up the value of name, and loads Bima into it."],
    ['Gerbong kedua punya tambahan titik dua dan koma. Itu namanya format spec. Jadi angkanya diberi pemisah ribuan, lebih enak dibaca, kan?', "The second wagon has a little extra: a colon and a comma. That's a format spec. It adds a thousands separator to the number. Much easier to read, right?"],
    ['Dan hasilnya, satu string utuh. Di dalam kurung kurawal kamu bebas menulis expression apa saja. Misalnya harga kali dua, atau angka dengan dua desimal.', "And the result is one complete string. Inside the curly braces you can write any expression you like. For example, price times two, or a number with two decimal places."],
  ],
  'nama-tipe': [
    ['Hati-hati, input dari pengguna itu selalu string. Empat puluh dua ini kelihatannya angka, tapi taip-nya string. Kalau langsung ditambah satu, pasti error.', "Careful: input from a user is always a string. This forty two looks like a number, but its type is string. If you try to add one to it, you'll get an error."],
    ['Solusinya, gerbang yang bernama int. Isi string-nya masuk dari satu sisi, dan keluar objek int yang baru di sisi lain. Objek yang lama tidak berubah.', "The solution is the int gate. The string goes in on one side, and a new int object comes out on the other. The original object stays the same."],
    ['Sekarang angkanya sudah bisa dihitung. Kalau ragu, tanya saja ke function taip, dia akan memastikan taip-nya.', "Now we can do maths with it. And if you're ever unsure, just ask the type function. It will tell you exactly what you have."],
    ['Wah, yang ini tidak bisa! A, b, c itu bukan angka. Gerbangnya memerah, dan saya tolak dengan ValueError.', "Hold on, not this one! A, b, c is not a number. The gate turns red, and I reject it with a ValueError."],
    ['Kalau namanya ditulis dengan huruf besar semua, itu tandanya constant. Python sebenarnya tidak menguncinya. Tapi itu janji antar programmer: nilai ini jangan diubah. Oh ya, float dan string juga punya gerbang konversinya sendiri.', "When a name is written in all capitals, that marks a constant. Python doesn't actually lock it. It's more of a promise between programmers: please don't change this value. Oh, and float and string have their own conversion gates too."],
  ],
  'operator-bagi': [
    ['Ada tujuh belas kristal, mau dibagi rata ke lima teman. Menariknya, Python punya tiga cara untuk menjawabnya.', "We have seventeen crystals to share equally between five friends. And here's the fun part: Python has three different ways to answer that."],
    ['Garis miring satu, itu pembagian biasa. Hasilnya selalu float: tiga koma empat. Cocok untuk rata-rata. Tapi kristal kan, tidak bisa dipotong.', "A single slash is ordinary division. The result is always a float: three point four. That's great for averages. But you can't really cut up a crystal."],
    ['Garis miring dobel, namanya floor division. Ini menjawab, setiap orang dapat berapa kristal utuh? Jawabannya tiga. Lihat, semuanya kebagian tiga, dan semuanya senang!', "A double slash is called floor division. It answers the question: how many whole crystals does each friend get? The answer is three. Look, everyone gets three, and everyone's happy!"],
    ['Lalu tanda persen, namanya modulo. Ini sisanya, dua kristal merah yang tidak kebagian. Jadi tujuh belas sama dengan lima kali tiga, tambah dua.', "Then there's the percent sign, called modulo. It gives you the remainder: the two red crystals left over. So seventeen equals five times three, plus two."],
    ['Modulo sering dipakai untuk mengecek genap atau ganjil. Kita pasangkan dua-dua, dan ternyata ada satu yang sendirian. Berarti tujuh belas itu ganjil.', "Modulo is often used to check whether a number is even or odd. Pair them up two by two, and there's one left all alone. So seventeen is odd."],
  ],
  'operator-urutan': [
    ['Kita membaca hitungan ini dari kiri ke kanan, tapi Python melihatnya sebagai pohon. Operator yang lebih kuat menggantung lebih dalam, dan dihitung lebih dulu.', "We read this calculation from left to right, but Python sees it as a tree. The stronger operators hang lower down, and they get worked out first."],
    ['Yang paling kuat adalah pangkat. Empat pangkat dua, melebur jadi enam belas.', "The strongest one is the power operator. Four to the power of two melts into sixteen."],
    ['Berikutnya perkalian. Tiga kali enam belas, empat puluh delapan. Sama seperti di pelajaran matematika: kali dan bagi dulu, baru tambah dan kurang.', "Next comes multiplication. Three times sixteen is forty eight. Just like in maths class: multiply and divide first, then add and subtract."],
    ['Terakhir, penjumlahan. Dua tambah empat puluh delapan. Hasilnya lima puluh!', "And finally, addition. Two plus forty eight. The answer is fifty!"],
    ['Sekarang kita tambahkan kurung, dan bentuk pohonnya berubah. Tanda tambah jadi menggantung lebih dalam, jadi dia dihitung duluan: lima.', "Now let's add parentheses, and the tree changes shape. The plus sign now hangs lower, so it gets worked out first: five."],
    ['Baru kemudian dikali empat, jadi dua puluh. Kalau kamu ragu, pakai kurung saja. Yang membaca kodemu juga akan berterima kasih.', "Only then is it multiplied by four, which makes twenty. If you're ever in doubt, just use parentheses. Whoever reads your code will thank you."],
  ],
  'operator-tipe': [
    ['Selamat datang di bengkel! Di sini, dua balok ditempa jadi satu hasil. Kalau int ditambah dengan int, hasilnya tetap int juga.', "Welcome to the number workshop! Two blocks get forged into one result. Add an int to an int, and you still get an int."],
    ['Tapi begitu ada satu float saja, hasilnya ikut jadi float. Python memilih taip yang lebih umum.', "But as soon as there's even one float, the result becomes a float too. Python goes with the more general type."],
    ['Dan ini yang sering bikin kaget. Pembagian biasa selalu menghasilkan float, walaupun hasilnya bulat. Enam dibagi tiga, dua koma nol.', "And this one catches people out. Ordinary division always gives you a float, even when it divides evenly. Six divided by three is two point zero."],
    ['Hebatnya lagi, di Python, int itu tidak punya batas ukuran. Dua pangkat sepuluh hasilnya seribu dua puluh empat. Dua pangkat seratus pun, tetap dihitung dengan tepat.', "Here's something great: in Python, an int has no size limit. Two to the power of ten is one thousand and twenty four. Even two to the power of a hundred comes out exactly right."],
    ['Saya ingatkan, hati-hati dengan float. Angka ini disimpan dalam bentuk biner, jadi nilai aslinya sedikit lebih kecil dari yang tertulis. Makanya, setelah dibulatkan, hasilnya dua koma enam tujuh, bukan dua koma enam delapan.', "A word of warning about floats. This number is stored in binary, so the real value is slightly smaller than what you typed. That's why, when you round it, you get two point six seven, and not two point six eight."],
    ['Masih banyak function angka bawaan lainnya. Ada abs untuk nilai mutlak, ada round, min, max, dan pow. Selamat mencoba!', "There are plenty of other built in number functions. There's abs for the absolute value, plus round, min, max, and pow. Have fun trying them out!"],
  ],
};

const CEK: Record<string, number[]> = { 'cetak-comment': [0, 1, 2, 3], 'nama-tipe': [3], 'operator-tipe': [4] };
export const suaraCek = (kunci: string, i: number) => CEK[kunci]?.includes(i) ?? false;
