/** Modul Belajar Rust — Level 1 (Pemula), modul 1: output, variable, angka. Format: materi + 5 task per materi. */
import type { BlokMateri } from '../kurikulum/tipe.ts';
import { R, awas, gaya, h, info, kodeMentah, langkah, p, poin, ringkasan, tabel, teks, tujuan } from './penjelasan/bantu.ts';
import { ambil } from './rust-sumber.ts';
import { modulTask, type Task } from './tipe.ts';

type IsianTask = {
  id: string; title: string; minutes?: number; kasus?: string; brief: string[]; hints: string[];
  starter?: string; ref: string; keluaran: string; wajib?: [string, string][]; panduan: string[]; tugas?: boolean;
};

const AWAL = 'fn main() {\n    \n}\n';
const CARA = 'Tulis kodemu di dalam `fn main() { ... }`. Tempa menjalankan program, lalu membandingkan output-nya baris demi baris dengan output yang diminta.';

export function task(t: IsianTask): Task {
  return {
    id: t.id, title: t.title, minutes: t.minutes ?? 8, kasus: t.kasus, tugas: t.tugas,
    brief: [...t.brief, 'Output yang diminta:\n```\n' + t.keluaran + '\n```', CARA],
    hints: t.hints, starter: t.starter ?? AWAL, ref: t.ref.trimEnd() + '\n', tests: '',
    keluaran: t.keluaran, wajib: (t.wajib ?? []).map(([re, pesan]) => ({ re, pesan })),
    panduan: [h('Langkah demi langkah'), langkah(...t.panduan)],
  };
}

const WAJIB_MAIN: [string, string] = [R`fn\s+main\s*\(\s*\)`, 'Ada `fn main()`'];

/* ------------------------------------------------------------------ */
/* Materi 1: program pertama                                           */
/* ------------------------------------------------------------------ */
const M1: BlokMateri[] = [
  ...tujuan(
    'Tahu apa itu Rust dan bagaimana program Rust berjalan, dari source code sampai output.',
    'Menulis program paling sederhana: `fn main` dan `println!`.',
    'Mencetak beberapa baris, termasuk baris kosong dengan `println!()`.',
    'Mengerti mengapa kode harus berada di dalam function.',
    'Membaca pesan error compiler tanpa panik.',
  ),
  ...ambil('rs-101-halo', 'Apa itu Rust?'),
  h('Cara belajar di modul ini'),
  p('Setiap **materi** di modul ini adalah satu halaman bacaan, lalu diikuti **5 task** yang bisa kamu kerjakan satu per satu. Task 1 biasanya paling mudah: hampir sama dengan contoh di materi. Task berikutnya pelan-pelan menambah tantangan, tetapi **semua task hanya memakai hal yang sudah dijelaskan** di materi ini atau materi sebelumnya. Kalau kamu menemukan task yang terasa memakai sesuatu yang belum pernah dibahas, itu bug di Tempa, bukan kesalahanmu.'),
  p('Di awal modul ini, kamu belum belajar membuat function sendiri. Karena itu task di Level 1 bagian awal dinilai dengan cara yang paling sederhana: Tempa **menjalankan program kamu**, mengambil semua teks yang dicetak, lalu membandingkannya **baris demi baris** dengan output yang diminta. Huruf besar-kecil, spasi, titik, dan koma ikut dibandingkan, jadi teliti ya. Spasi berlebih di ujung baris diabaikan.'),
  p('Setiap contoh kode punya tombol **Jalankan**. Tekan, ubah sedikit, jalankan lagi, dan amati perubahannya. Membaca saja tidak cukup untuk belajar pemrograman; tanganmu harus ikut mengetik.'),
  h('Program Rust paling sederhana'),
  kodeMentah('main.rs', R`fn main() {
    println!("Halo, dunia!");
}`),
  p('Mari bedah satu per satu, karena tiga baris ini memuat banyak aturan yang akan kamu pakai terus:'),
  langkah(
    '`fn` adalah keyword untuk membuat **function**. Function adalah sekumpulan perintah yang diberi nama. Nanti di materi tersendiri kamu akan membuat function sendiri; untuk sekarang cukup kenal satu function: `main`.',
    '`main` adalah nama function istimewa. Saat program dijalankan, sistem operasi memanggil `main` lebih dulu. Semua yang ingin dikerjakan program harus dimulai dari sini. Tanpa `fn main`, program tidak bisa dijalankan.',
    '`()` setelah `main` adalah tempat parameter. Untuk `main`, tempat itu selalu kosong.',
    '`{` dan `}` (kurung kurawal) menandai awal dan akhir **function body**, yaitu isi function. Semua perintah ditulis di antara keduanya.',
    '`println!` mencetak teks ke layar lalu pindah ke baris baru. Huruf `ln` artinya *line*. Tanda seru `!` menandakan `println!` adalah **macro**, bukan function biasa. Macro dipakai karena `println!` bisa menerima jumlah isian yang berbeda-beda; detailnya ada di bagian Pendalaman.',
    '`"Halo, dunia!"` adalah **string literal**: teks yang ditulis langsung di kode, diapit tanda kutip ganda `"`. Tanda kutip tidak ikut tercetak.',
    'Titik koma `;` menutup sebuah **statement** (satu perintah). Lupa titik koma setelah `println!(...)` adalah error yang paling sering terjadi di awal.',
  ),
  h('Indentasi dan kerapian'),
  p('Isi function ditulis menjorok 4 spasi. Compiler sebenarnya tidak peduli spasi, tetapi seluruh komunitas Rust memakai gaya yang sama, dan alat `rustfmt` merapikannya otomatis. Di Tempa, ada tombol **Rapikan dengan rustfmt** di editor latihan. Biasakan menekan tombol itu sebelum menjalankan kode; latihan juga memeriksa apakah kodemu sudah rapi.'),
  gaya(['rs_indentasi'], 'Indentasi memakai 4 spasi, bukan tab. Kurung kurawal pembuka berada di baris yang sama dengan `fn main()`.', R`fn main()
{
  println!("Halo");
}`, R`fn main() {
    println!("Halo");
}`),
  h('Mencetak beberapa baris'),
  p('Setiap `println!` mencetak satu baris. Program dijalankan dari atas ke bawah, jadi urutan `println!` menentukan urutan baris di output.'),
  kodeMentah('Tiga baris berurutan', R`fn main() {
    println!("Baris pertama");
    println!("Baris kedua");
    println!("Baris ketiga");
}`),
  p('Untuk mencetak **baris kosong**, panggil `println!()` tanpa isi. Jangan menulis `println!("")`: hasilnya sama, tetapi Clippy (alat pemeriksa gaya Rust) akan memberi warning karena ada cara yang lebih ringkas.'),
  kodeMentah('Baris kosong sebagai pemisah', R`fn main() {
    println!("Judul");
    println!();
    println!("Isi paragraf.");
}`),
  h('Aturan penting: kode harus berada di dalam function'),
  p('Di Python, kamu bisa menulis `print("halo")` langsung di file. Di Rust **tidak bisa**. Di luar semua kurung kurawal (disebut *top level* file) hanya boleh ada **item**, misalnya definisi function. Perintah seperti `println!` harus berada **di dalam** sebuah function, dan untuk sekarang function itu adalah `main`.'),
  kodeMentah('Ditolak: perintah di luar function', R`println!("Halo");

fn main() {}`, 'Contoh ini sengaja salah. Compiler menolaknya sebelum program sempat berjalan. Pindahkan baris `println!` ke dalam kurung kurawal `main` agar benar.'),
  h('Membaca pesan error compiler'),
  p('Pesan error Rust terkenal paling ramah di antara bahasa pemrograman. Strukturnya selalu sama: baris pertama berisi **jenis error** dan kodenya (misalnya `error[E0308]`), lalu tanda `-->` menunjuk **file, baris, dan kolom**, lalu potongan kode dengan garis `^^^` di bawah bagian yang bermasalah, dan sering kali ada baris `help:` berisi saran perbaikan. Baca dari atas ke bawah, temukan baris yang ditunjuk, dan perhatikan `help:`.'),
  teks('Contoh: lupa titik koma', R`error: expected ';', found 'println'
 --> src/main.rs:2:24
  |
2 |     println!("Satu")
  |                     ^ help: add ';' here
3 |     println!("Dua");
  |     ------- unexpected token`),
  p('Di Tempa, pesan compiler ditampilkan di panel Output, dan di bawahnya ada petunjuk berbahasa Indonesia untuk error yang paling sering terjadi. Error bukan kegagalan; error adalah compiler yang sedang mengajarimu.'),
  ...ambil('rs-101-halo', 'Pendalaman: apa yang sebenarnya terjadi saat program Rust dijalankan', 'Pendalaman: mengapa main istimewa', 'Pendalaman: item dan statement, dua dunia yang berbeda'),
  ...ringkasan(
    'Program Rust dimulai dari `fn main() { ... }`.',
    '`println!("...")` mencetak satu baris; `println!()` mencetak baris kosong.',
    'Setiap statement diakhiri `;`. Isi function menjorok 4 spasi.',
    'Perintah harus berada di dalam function; di top level hanya boleh ada item.',
    'Baca pesan error dari atas: jenis error, lokasi `-->`, garis `^^^`, lalu `help:`.',
  ),
];

const T1: Task[] = [
  task({
    id: 'rs-l1-1-1', title: 'Halo, dunia!', minutes: 5,
    brief: ['Cetak tepat satu baris: `Halo, dunia!`'],
    hints: ['Tulis `println!("Halo, dunia!");` di dalam kurung kurawal `main`.', 'Jangan lupa titik koma di akhir.'],
    ref: R`fn main() {
    println!("Halo, dunia!");
}`,
    keluaran: 'Halo, dunia!',
    wajib: [WAJIB_MAIN, [R`println!`, 'Memakai `println!`']],
    panduan: ['Editor sudah berisi `fn main() { }` yang kosong.', 'Di baris kosong di dalamnya, tulis `println!` diikuti teks dalam tanda kurung dan tanda kutip.', 'Akhiri dengan titik koma, tekan Rapikan, lalu Jalankan.'],
  }),
  task({
    id: 'rs-l1-1-2', title: 'Perkenalan tiga baris',
    brief: ['Cetak tiga baris perkenalan persis seperti output di bawah.'],
    hints: ['Satu `println!` untuk satu baris, jadi kamu butuh tiga `println!`.', 'Perhatikan titik di akhir setiap kalimat.'],
    ref: R`fn main() {
    println!("Nama saya Bill.");
    println!("Saya bekerja di BPS.");
    println!("Saya sedang belajar Rust.");
}`,
    keluaran: 'Nama saya Bill.\nSaya bekerja di BPS.\nSaya sedang belajar Rust.',
    wajib: [WAJIB_MAIN],
    panduan: ['Tulis `println!` pertama untuk baris pertama.', 'Tambahkan `println!` kedua dan ketiga di bawahnya, masing-masing di baris sendiri.', 'Bandingkan hasilmu dengan output yang diminta, karakter demi karakter.'],
  }),
  task({
    id: 'rs-l1-1-3', title: 'Baris kosong sebagai pemisah',
    brief: ['Cetak judul, satu baris kosong, lalu dua baris isi.', 'Gunakan `println!()` untuk baris kosong.'],
    hints: ['Baris kosong = `println!();`', 'Hindari `println!("")`, karena Clippy memberi warning.'],
    ref: R`fn main() {
    println!("CATATAN HARIAN");
    println!();
    println!("Hari ini saya menulis program Rust pertama.");
    println!("Ternyata tidak sesulit yang saya kira.");
}`,
    keluaran: 'CATATAN HARIAN\n\nHari ini saya menulis program Rust pertama.\nTernyata tidak sesulit yang saya kira.',
    wajib: [[R`println!\(\s*\)`, 'Memakai `println!()` untuk baris kosong']],
    panduan: ['Cetak judul dengan `println!`.', 'Tulis `println!();` tanpa isi untuk baris kosong.', 'Cetak dua baris isi.'],
  }),
  task({
    id: 'rs-l1-1-4', title: 'Kotak dari karakter',
    brief: ['Gambar kotak dengan karakter `+`, `-`, dan `|` seperti di bawah.', 'Spasi di dalam kotak harus tepat.'],
    hints: ['Setiap baris gambar adalah satu `println!`.', 'Salin baris output ke dalam tanda kutip satu per satu.'],
    ref: R`fn main() {
    println!("+--------+");
    println!("|  RUST  |");
    println!("+--------+");
}`,
    keluaran: '+--------+\n|  RUST  |\n+--------+',
    panduan: ['Hitung jumlah tanda `-` di baris pertama (8).', 'Baris tengah: `|`, dua spasi, `RUST`, dua spasi, `|`.', 'Baris ketiga sama dengan baris pertama.'],
  }),
  task({
    id: 'rs-l1-1-5', title: 'Perbaiki program yang ditolak',
    kasus: 'Temanmu menulis program, tetapi compiler menolaknya. Perbaiki tanpa mengubah teks yang dicetak.',
    brief: ['Program awal ditolak compiler karena dua kesalahan: ada perintah di luar function dan ada titik koma yang hilang.', 'Perbaiki sampai outputnya sesuai.'],
    hints: ['Semua `println!` harus berada di dalam kurung kurawal `main`.', 'Setiap `println!(...)` diakhiri `;`.', 'Urutan baris output ikut dinilai.'],
    starter: R`println!("Selamat pagi!");

fn main() {
    println!("Ayo belajar.")
    println!("Semangat!");
}
`,
    ref: R`fn main() {
    println!("Selamat pagi!");
    println!("Ayo belajar.");
    println!("Semangat!");
}`,
    keluaran: 'Selamat pagi!\nAyo belajar.\nSemangat!',
    panduan: ['Jalankan dulu dan baca pesan error-nya.', 'Pindahkan `println!("Selamat pagi!");` ke baris pertama di dalam `main`.', 'Tambahkan titik koma yang hilang, lalu jalankan lagi.'],
  }),
];

/* ------------------------------------------------------------------ */
/* Materi 2: teks, escape & comment                                    */
/* ------------------------------------------------------------------ */
const M2: BlokMateri[] = [
  ...tujuan(
    'Membedakan `println!`, `print!`, dan `eprintln!`.',
    'Menulis karakter khusus di dalam string: kutip ganda, backslash, baris baru, tab.',
    'Menulis comment untuk menjelaskan atau menonaktifkan kode.',
  ),
  h('print! tanpa pindah baris'),
  p('`println!` selalu menambahkan **baris baru** di akhir. Saudaranya, `print!`, mencetak teks **tanpa** pindah baris, sehingga `print!` berikutnya melanjutkan di baris yang sama. Gunakan `print!` bila kamu ingin menyusun satu baris dari beberapa bagian.'),
  kodeMentah('print! dan println!', R`fn main() {
    print!("Satu, ");
    print!("dua, ");
    println!("tiga!");
    println!("Baris baru.");
}`),
  p('Output contoh di atas hanya dua baris: `Satu, dua, tiga!` lalu `Baris baru.`. Bagian dari dua `print!` dan satu `println!` digabung di baris yang sama, dan baru `println!` yang menutup barisnya.'),
  h('Escape sequence: karakter khusus di dalam string'),
  p('String literal diapit tanda kutip ganda. Lalu bagaimana mencetak tanda kutip ganda itu sendiri? Kalau kamu menulis `"Dia berkata "halo""`, compiler mengira string sudah selesai di kutip kedua. Solusinya adalah **escape sequence**: karakter backslash `\\` diikuti satu karakter, yang berarti "karakter berikut punya arti khusus".'),
  tabel(['Ditulis di kode', 'Yang tercetak'], ['`\\"`', 'tanda kutip ganda `"`'], ['`\\\\`', 'satu backslash `\\`'], ['`\\n`', 'pindah baris (*newline*)'], ['`\\t`', 'tab'], ['`\\\'`', "kutip tunggal (boleh juga ditulis langsung di string)"]),
  kodeMentah('Mencoba escape sequence', R`fn main() {
    println!("Dia berkata: \"Rust itu cepat.\"");
    println!("Folder: C:\\Users\\ani");
    println!("Baris satu\nBaris dua");
    println!("Nama\tUmur");
}`),
  p('Perhatikan `\\n`: dengan satu `println!`, kamu bisa mencetak beberapa baris. Bagian sebelum `\\n` di baris pertama, bagian sesudahnya di baris berikutnya.'),
  awas('Backslash yang berdiri sendiri, misalnya `"C:\\Users"` dengan satu backslash, membuat compiler mengira `\\U` adalah escape sequence lalu menolaknya. Untuk mencetak satu backslash, tulis dua: `\\\\`.'),
  h('Comment: catatan untuk manusia'),
  p('**Comment** adalah teks di dalam kode yang diabaikan compiler. Comment ditulis untuk manusia: menjelaskan *mengapa* kode ditulis begitu, atau menonaktifkan sementara sebuah baris tanpa menghapusnya.'),
  kodeMentah('Jenis comment', R`fn main() {
    // Comment satu baris dimulai dengan dua garis miring.
    println!("Tercetak");
    // println!("Tidak tercetak karena diubah menjadi comment");

    /* Comment blok bisa
       lebih dari satu baris. */
    println!("Juga tercetak"); // comment boleh di akhir baris
}`),
  p('Ada juga **doc comment** `///` yang dipakai untuk dokumentasi function; kamu akan bertemu dengannya saat belajar function. Prinsip yang dipegang banyak programmer Rust: kode yang jelas tidak butuh banyak comment. Tulis comment untuk menjelaskan alasan, bukan mengulang apa yang sudah terlihat dari kode.'),
  h('eprintln!: pesan error ke saluran terpisah'),
  p('Program punya dua saluran output teks: **stdout** (output standar, untuk hasil) dan **stderr** (untuk pesan error atau log). `println!` dan `print!` menulis ke stdout, sedangkan `eprintln!` dan `eprint!` menulis ke stderr. Di layar keduanya terlihat sama, tetapi bila output program disimpan ke file atau dibaca program lain, hanya stdout yang dibawa. Itulah sebabnya pesan error sebaiknya dikirim ke stderr: agar tidak mengotori hasil.'),
  kodeMentah('stdout dan stderr', R`fn main() {
    println!("Hasil: 42");
    eprintln!("Peringatan: data bulan Maret belum lengkap");
}`),
  info('Di task Tempa, hanya **stdout** yang dibandingkan dengan output yang diminta. Pesan dari `eprintln!` tetap tampil di panel Output, tetapi tidak ikut dinilai.'),
  ...ambil('rs-101-halo', 'Pendalaman: mengapa println! adalah macro, bukan function', 'Pendalaman: tiga aliran output'),
  ...ringkasan(
    '`print!` tidak pindah baris; `println!` pindah baris di akhir.',
    'Escape sequence: `\\"` kutip ganda, `\\\\` backslash, `\\n` baris baru, `\\t` tab.',
    '`//` comment satu baris, `/* */` comment blok. Comment diabaikan compiler.',
    '`eprintln!` menulis ke stderr, terpisah dari hasil di stdout.',
  ),
];

const T2: Task[] = [
  task({
    id: 'rs-l1-2-1', title: 'Satu baris dari tiga bagian',
    brief: ['Cetak `Satu, dua, tiga, empat!` dalam satu baris.', 'Gunakan `print!` untuk bagian awal dan `println!` untuk bagian terakhir.'],
    hints: ['`print!("Satu, ");` tidak pindah baris.', 'Bagian terakhir pakai `println!` agar barisnya ditutup.'],
    ref: R`fn main() {
    print!("Satu, ");
    print!("dua, ");
    print!("tiga, ");
    println!("empat!");
}`,
    keluaran: 'Satu, dua, tiga, empat!',
    wajib: [[R`\bprint!`, 'Memakai `print!`']],
    panduan: ['Tulis `print!` untuk "Satu, " (perhatikan spasi setelah koma).', 'Lanjutkan dengan `print!` untuk "dua, " dan "tiga, ".', 'Tutup dengan `println!("empat!");`.'],
  }),
  task({
    id: 'rs-l1-2-2', title: 'Mengutip ucapan',
    brief: ['Cetak kalimat yang memuat tanda kutip ganda.'],
    hints: ['Tanda kutip ganda di dalam string ditulis `\\"`.'],
    ref: R`fn main() {
    println!("Guru berkata: \"Belajar sedikit setiap hari.\"");
}`,
    keluaran: 'Guru berkata: "Belajar sedikit setiap hari."',
    wajib: [[R`\\"`, 'Memakai escape `\\"`']],
    panduan: ['Mulai dengan `println!("Guru berkata: ` lalu tulis `\\"` untuk kutip pembuka.', 'Tulis kalimatnya, lalu `\\"` untuk kutip penutup.', 'Tutup string dengan `"`, kurung `)`, dan `;`.'],
  }),
  task({
    id: 'rs-l1-2-3', title: 'Lokasi folder di Windows',
    brief: ['Cetak lokasi folder yang memakai backslash.'],
    hints: ['Satu backslash ditulis `\\\\` di dalam string.'],
    ref: R`fn main() {
    println!("Data disimpan di D:\\BPS\\Sensus\\2026");
}`,
    keluaran: 'Data disimpan di D:\\BPS\\Sensus\\2026',
    wajib: [[R`\\\\`, 'Memakai escape `\\\\`']],
    panduan: ['Tulis teksnya, ganti setiap `\\` dengan `\\\\`.', 'Jalankan dan cek bahwa di output hanya ada satu backslash di setiap tempat.'],
  }),
  task({
    id: 'rs-l1-2-4', title: 'Tiga baris, satu println!',
    brief: ['Cetak tiga baris berikut dengan **satu** `println!` saja.', 'Gunakan `\\n` untuk pindah baris.'],
    hints: ['`\\n` di dalam string = pindah baris.', 'Seluruh isi `main` hanya satu `println!`.'],
    ref: R`fn main() {
    println!("Senin: kerja\nSelasa: kerja\nRabu: libur");
}`,
    keluaran: 'Senin: kerja\nSelasa: kerja\nRabu: libur',
    wajib: [[R`\{\s*println!\([^;]*\\n[^;]*\);\s*\}`, 'Isi `main` hanya satu `println!` yang memakai `\\n`']],
    panduan: ['Tulis satu `println!` berisi ketiga kalimat.', 'Di antara kalimat, sisipkan `\\n` tanpa spasi tambahan.', 'Pastikan tidak ada `println!` lain.'],
  }),
  task({
    id: 'rs-l1-2-5', title: 'Hasil ke stdout, peringatan ke stderr',
    brief: ['Cetak dua baris hasil ke stdout.', 'Cetak pesan `Catatan: angka masih sementara` ke **stderr** dengan `eprintln!`. Pesan ini tidak termasuk output yang dinilai.', 'Starter berisi baris yang sudah dijadikan comment; biarkan saja.'],
    hints: ['`eprintln!` ditulis sama seperti `println!`.', 'Baris yang diawali `//` tidak dijalankan.'],
    starter: R`fn main() {
    // println!("Baris ini sengaja dimatikan");
}
`,
    ref: R`fn main() {
    // println!("Baris ini sengaja dimatikan");
    println!("Jumlah usaha: 120");
    println!("Jumlah pekerja: 450");
    eprintln!("Catatan: angka masih sementara");
}`,
    keluaran: 'Jumlah usaha: 120\nJumlah pekerja: 450',
    wajib: [[R`eprintln!`, 'Memakai `eprintln!`']],
    panduan: ['Tulis dua `println!` untuk hasil.', 'Tambahkan `eprintln!` untuk pesan catatan.', 'Jalankan: pesan catatan tetap terlihat di panel, tetapi hanya dua baris hasil yang dinilai.'],
  }),
];

/* ------------------------------------------------------------------ */
/* Materi 3: variable & placeholder                                    */
/* ------------------------------------------------------------------ */
const M3: BlokMateri[] = [
  ...tujuan(
    'Memahami apa itu variable dan membuatnya dengan `let`.',
    'Menamai variable sesuai aturan dan gaya Rust (snake_case).',
    'Menyisipkan nilai variable ke teks dengan placeholder `{}` dan `{nama}`.',
    'Mengenal `{:?}` (format Debug).',
  ),
  ...ambil('rs-102-variabel', 'Apa itu variable?'),
  h('Membuat variable dengan let'),
  p('Variable dibuat dengan keyword `let`, diikuti nama, tanda `=`, nilai, lalu titik koma. Bacanya: "biarkan `nama` berisi nilai ini".'),
  kodeMentah('Variable pertama', R`fn main() {
    let nama = "Ani";
    let kota = "Medan";
    let umur = 20;
    println!("{nama} tinggal di {kota}");
    println!("Umur: {umur}");
}`),
  p('Di contoh ini ada dua jenis nilai: teks (`"Ani"`, `"Medan"`) dan angka (`20`). Rust menebak sendiri jenis nilainya; jenis nilai disebut **type**, dan materi berikutnya membahas type angka secara lengkap.'),
  ...ambil('rs-102-variabel', 'Aturan nama variable'),
  h('Placeholder: menyisipkan nilai ke teks'),
  p('Di dalam string `println!`, pasangan kurung kurawal disebut **placeholder**. Ada dua cara menulisnya:'),
  poin(
    '**Nama langsung** `{nama}`: tulis nama variable di dalam kurung kurawal. Ini cara yang dianjurkan karena paling mudah dibaca.',
    '**Kosong** `{}`: nilainya diberikan sesudah string, dipisah koma: `println!("{} tinggal di {}", nama, kota);`. Placeholder diisi berurutan: `{}` pertama dengan nilai pertama, dan seterusnya.',
  ),
  kodeMentah('Dua cara, hasil sama', R`fn main() {
    let nama = "Budi";
    let hobi = "membaca";
    println!("{nama} suka {hobi}.");
    println!("{} suka {}.", nama, hobi);
}`),
  p('Satu variable boleh dipakai berkali-kali di satu string, dan placeholder bisa berada di mana saja, termasuk di awal atau menempel dengan tanda baca.'),
  kodeMentah('Memakai variable berulang', R`fn main() {
    let produk = "kopi";
    println!("Hari ini {produk}, besok {produk}, lusa tetap {produk}!");
}`),
  gaya(['rs_uninlined'], 'Clippy menganjurkan menulis nama variable langsung di placeholder bila nilainya hanya sebuah variable.', R`println!("Halo, {}!", nama);`, R`println!("Halo, {nama}!");`),
  h('Format Debug {:?}'),
  p('Placeholder `{}` memakai format **Display**: tampilan yang rapi untuk manusia. Ada juga `{:?}`, format **Debug**, yang menampilkan nilai seperti yang ditulis programmer. Untuk teks, Debug menampilkan tanda kutipnya juga. Format ini sangat berguna saat mencari bug, karena kamu bisa melihat spasi tersembunyi di awal atau akhir teks.'),
  kodeMentah('Display vs Debug', R`fn main() {
    let kode = " A01 ";
    println!("Display: [{kode}]");
    println!("Debug:   [{kode:?}]");
}`),
  p('Bentuk `{kode:?}` (nama + titik dua + tanda tanya) dan `{:?}` (kosong, nilainya di belakang) sama-sama boleh.'),
  ...ambil('rs-102-variabel', 'Variable yang tidak dipakai'),
  ...ambil('rs-101-halo', 'Pendalaman: item dan statement, dua dunia yang berbeda => Pendalaman: mengapa let hanya boleh di dalam function'),
  ...ringkasan(
    '`let nama = nilai;` membuat variable.',
    'Nama variable memakai snake_case: huruf kecil, kata dipisah garis bawah.',
    '`{nama}` menyisipkan nilai variable; `{}` diisi nilai sesudah string secara berurutan.',
    '`{:?}` menampilkan format Debug; untuk teks, tanda kutip ikut tampil.',
  ),
];

const T3: Task[] = [
  task({
    id: 'rs-l1-3-1', title: 'Kartu nama',
    brief: ['Buat variable `nama` berisi `"Sari"` dan `kota` berisi `"Sibolga"`.', 'Cetak kalimat di bawah memakai placeholder, bukan menulis nama langsung di string.'],
    hints: ['`let nama = "Sari";`', 'Di dalam string: `{nama}` dan `{kota}`.'],
    ref: R`fn main() {
    let nama = "Sari";
    let kota = "Sibolga";
    println!("{nama} tinggal di {kota}.");
}`,
    keluaran: 'Sari tinggal di Sibolga.',
    wajib: [[R`let\s+nama\s*=`, 'Ada variable `nama`'], [R`let\s+kota\s*=`, 'Ada variable `kota`'], [R`\{nama\}|\{\}`, 'Memakai placeholder']],
    panduan: ['Buat dua variable dengan `let`.', 'Tulis `println!` dengan `{nama}` dan `{kota}` di dalam string.', 'Jalankan dan cocokkan titik di akhir kalimat.'],
  }),
  task({
    id: 'rs-l1-3-2', title: 'Placeholder berurutan',
    brief: ['Buat variable `hari` berisi `"Kamis"` dan `kegiatan` berisi `"rapat tim"`.', 'Cetak kalimat di bawah dengan placeholder kosong `{}` dan nilai di belakang string.'],
    hints: ['`println!("Hari {} ada {}.", hari, kegiatan);`', 'Urutan nilai sesudah string menentukan isi placeholder.'],
    ref: R`fn main() {
    let hari = "Kamis";
    let kegiatan = "rapat tim";
    println!("Hari {} ada {}.", hari, kegiatan);
}`,
    keluaran: 'Hari Kamis ada rapat tim.',
    wajib: [[R`println!\("[^"]*\{\}[^"]*\{\}[^"]*",\s*hari,\s*kegiatan\s*\)`, 'Memakai `{}` dengan nilai `hari, kegiatan` sesudah string']],
    panduan: ['Buat kedua variable.', 'Di string, tulis `{}` di tempat hari dan di tempat kegiatan.', 'Sesudah string, tulis `, hari, kegiatan` sesuai urutan.'],
  }),
  task({
    id: 'rs-l1-3-3', title: 'Satu variable, tiga kali',
    brief: ['Buat variable `kata` berisi `"maju"`.', 'Cetak kalimat di bawah. Kata "maju" harus berasal dari variable, bukan ditulis langsung.'],
    hints: ['Satu variable boleh dipakai berkali-kali: `{kata}`.'],
    ref: R`fn main() {
    let kata = "maju";
    println!("{kata}, {kata}, terus {kata}!");
}`,
    keluaran: 'maju, maju, terus maju!',
    wajib: [[R`let\s+kata\s*=`, 'Ada variable `kata`'], [R`println!\("(?:(?!maju)[^"])*"`, 'Kata "maju" tidak ditulis langsung di string `println!`']],
    panduan: ['Buat variable `kata`.', 'Tulis string dengan tiga `{kata}` beserta koma, spasi, kata "terus", dan tanda seru.'],
  }),
  task({
    id: 'rs-l1-3-4', title: 'Biodata dengan angka',
    brief: ['Buat variable `nama` (`"Doni"`), `umur` (`27`), dan `jabatan` (`"Statistisi"`).', 'Cetak tiga baris biodata.'],
    hints: ['Angka ditulis tanpa tanda kutip: `let umur = 27;`', 'Placeholder bekerja sama untuk teks maupun angka.'],
    ref: R`fn main() {
    let nama = "Doni";
    let umur = 27;
    let jabatan = "Statistisi";
    println!("Nama    : {nama}");
    println!("Umur    : {umur} tahun");
    println!("Jabatan : {jabatan}");
}`,
    keluaran: 'Nama    : Doni\nUmur    : 27 tahun\nJabatan : Statistisi',
    wajib: [[R`let\s+umur\s*=\s*27\s*;`, 'Variable `umur` berisi angka 27 (tanpa kutip)']],
    panduan: ['Buat tiga variable.', 'Cetak tiga baris. Perhatikan jumlah spasi sebelum titik dua agar sejajar.'],
  }),
  task({
    id: 'rs-l1-3-5', title: 'Menemukan spasi tersembunyi',
    kasus: 'Kode wilayah dari sebuah file ternyata punya spasi di depan dan belakangnya. Tampilkan dua versi agar spasinya terlihat.',
    brief: ['Buat variable `kode` berisi `"  1273 "` (dua spasi di depan, satu di belakang).', 'Cetak baris pertama dengan format Display di dalam kurung siku, baris kedua dengan format Debug.'],
    hints: ['Display: `[{kode}]`', 'Debug: `{kode:?}` menampilkan tanda kutip.'],
    ref: R`fn main() {
    let kode = "  1273 ";
    println!("[{kode}]");
    println!("{kode:?}");
}`,
    keluaran: '[  1273 ]\n"  1273 "',
    wajib: [[R`:\?\}`, 'Memakai format Debug `{:?}`']],
    panduan: ['Buat variable `kode` dengan spasi persis seperti diminta.', 'Cetak `[{kode}]`.', 'Cetak `{kode:?}` di baris berikutnya.'],
  }),
];

/* ------------------------------------------------------------------ */
/* Materi 4: angka & aritmetika                                         */
/* ------------------------------------------------------------------ */
const M4: BlokMateri[] = [
  ...tujuan(
    'Mengenal type angka: integer (`i32`, `u32`, `i64`, `u64`) dan floating point (`f64`).',
    'Menulis type annotation: `let x: f64 = 2.5;`.',
    'Berhitung dengan `+ - * /` dan remainder `%`, termasuk perbedaan pembagian integer dan desimal.',
    'Mengatur jumlah angka di belakang koma dengan `{:.2}`.',
  ),
  ...ambil('rs-103-tipe', 'Kenapa Rust peduli ukuran angka?', 'Cara menulis angka'),
  ...ambil('rs-102-variabel', 'Type inference dan type annotation'),
  ...ambil('rs-108-operator', 'Operator aritmetika'),
  h('Pembagian integer dan remainder'),
  p('Bila kedua angka integer, `/` menghasilkan integer: bagian pecahannya **dibuang**, bukan dibulatkan. `7 / 2` hasilnya `3`, dan `-7 / 2` hasilnya `-3`. Sisanya bisa didapat dengan operator **remainder** `%`: `7 % 2` hasilnya `1`. Pasangan `/` dan `%` ini sangat berguna untuk memecah satuan, misalnya menit menjadi jam dan menit.'),
  kodeMentah('Menit menjadi jam', R`fn main() {
    let total_menit = 135;
    let jam = total_menit / 60;
    let menit = total_menit % 60;
    println!("{total_menit} menit = {jam} jam {menit} menit");
}`),
  p('Kalau kamu ingin hasil desimal, kedua angka harus `f64`. Cara termudah: tulis literal dengan titik desimal, misalnya `7.0 / 2.0` yang hasilnya `3.5`.'),
  ...ambil('rs-108-operator', 'Kedua sisi harus ber-type sama', 'Urutan pengerjaan'),
  h('Mengatur angka desimal di output'),
  p('Hasil perhitungan desimal sering punya banyak angka di belakang koma, misalnya `10.0 / 3.0` menjadi `3.3333333333333335`. Untuk menampilkan dua angka di belakang koma, tambahkan `:.2` di placeholder: `{hasil:.2}` atau `{:.2}`. Angkanya **dibulatkan** saat ditampilkan, sementara nilai aslinya di variable tidak berubah.'),
  kodeMentah('Presisi desimal', R`fn main() {
    let hasil = 10.0 / 3.0;
    println!("{hasil}");
    println!("{hasil:.2}");
    println!("{hasil:.0}");
    println!("{:.1}", 2.25);
}`),
  info('Rust memakai titik sebagai pemisah desimal, bukan koma. Angka ribuan boleh diberi garis bawah agar mudah dibaca: `1_000_000` sama dengan `1000000`.'),
  ...ambil('rs-108-operator', 'Pendalaman: mengapa 7 / 2 menjadi 3'),
  ...ambil('rs-103-tipe', 'Pendalaman: bagaimana angka disimpan', 'Pendalaman: memilih type angka yang tepat'),
  ...ringkasan(
    'Integer: `i32` (bawaan), `i64`, `u32`, `u64`. Desimal: `f64` (bawaan).',
    'Type annotation ditulis `let x: f64 = 2.5;`.',
    'Pembagian integer membuang pecahan; `%` mengambil remainder.',
    'Kedua sisi operator harus ber-type sama.',
    '`{x:.2}` menampilkan dua angka di belakang koma.',
  ),
];

const T4: Task[] = [
  task({
    id: 'rs-l1-4-1', title: 'Total belanja',
    brief: ['Harga satu buku `45000`, jumlah yang dibeli `3`.', 'Simpan keduanya di variable `harga` dan `jumlah`, hitung `total`, lalu cetak.'],
    hints: ['`let total = harga * jumlah;`'],
    ref: R`fn main() {
    let harga = 45_000;
    let jumlah = 3;
    let total = harga * jumlah;
    println!("Total: {total}");
}`,
    keluaran: 'Total: 135000',
    wajib: [[R`let\s+total\s*=[^;]*\*`, 'Variable `total` dihitung dengan perkalian']],
    panduan: ['Buat variable `harga` dan `jumlah`.', 'Buat `total` dari perkalian keduanya.', 'Cetak dengan `{total}`.'],
  }),
  task({
    id: 'rs-l1-4-2', title: 'Detik menjadi menit',
    brief: ['Variable `durasi` berisi `1000` detik.', 'Hitung menit penuh dan sisa detiknya dengan `/` dan `%`.'],
    hints: ['`durasi / 60` = menit penuh.', '`durasi % 60` = sisa detik.'],
    ref: R`fn main() {
    let durasi = 1000;
    let menit = durasi / 60;
    let detik = durasi % 60;
    println!("{durasi} detik = {menit} menit {detik} detik");
}`,
    keluaran: '1000 detik = 16 menit 40 detik',
    wajib: [[R`%\s*60`, 'Memakai `% 60`']],
    panduan: ['Buat `durasi`.', 'Hitung `menit` dengan pembagian integer.', 'Hitung `detik` dengan remainder, lalu cetak.'],
  }),
  task({
    id: 'rs-l1-4-3', title: 'Rata-rata nilai',
    brief: ['Tiga nilai ujian: `80.0`, `92.5`, `77.0` (type `f64`).', 'Cetak rata-ratanya dengan dua angka di belakang koma.'],
    hints: ['Jumlahkan dulu, lalu bagi `3.0` (bukan `3`, karena keduanya harus `f64`).', '`{rata:.2}`'],
    ref: R`fn main() {
    let a = 80.0;
    let b = 92.5;
    let c = 77.0;
    let rata = (a + b + c) / 3.0;
    println!("Rata-rata: {rata:.2}");
}`,
    keluaran: 'Rata-rata: 83.17',
    wajib: [[R`:\.2\}`, 'Memakai format `:.2`']],
    panduan: ['Buat tiga variable nilai.', 'Hitung `rata` dengan tanda kurung agar penjumlahan dikerjakan dulu.', 'Cetak dengan `:.2`.'],
  }),
  task({
    id: 'rs-l1-4-4', title: 'Celsius ke Fahrenheit',
    brief: ['Variable `celsius` bertype `f64` berisi `36.6`. Tulis type annotation-nya.', 'Rumus: F = C × 9 / 5 + 32. Cetak dengan dua angka di belakang koma.'],
    hints: ['`let celsius: f64 = 36.6;`', 'Pakai `9.0`, `5.0`, dan `32.0` agar semuanya `f64`.'],
    ref: R`fn main() {
    let celsius: f64 = 36.6;
    let fahrenheit = celsius * 9.0 / 5.0 + 32.0;
    println!("{celsius} C = {fahrenheit:.2} F");
}`,
    keluaran: '36.6 C = 97.88 F',
    wajib: [[R`let\s+celsius\s*:\s*f64`, 'Ada type annotation `celsius: f64`']],
    panduan: ['Tulis `let celsius: f64 = 36.6;`.', 'Hitung `fahrenheit` dengan literal desimal.', 'Cetak celsius apa adanya dan fahrenheit dengan `:.2`.'],
  }),
  task({
    id: 'rs-l1-4-5', title: 'Penduduk dalam juta',
    kasus: 'Jumlah penduduk sebuah provinsi `15386640`. Kepala bagian ingin angka itu ditampilkan dalam juta jiwa dan juga dibagi per kabupaten (33 kabupaten/kota).',
    brief: ['Simpan penduduk sebagai `u64` dengan garis bawah pemisah ribuan, dan versi desimalnya `15_386_640.0` sebagai `f64`.', 'Baris 1: penduduk apa adanya. Baris 2: dalam juta (dua desimal). Baris 3: rata-rata per wilayah sebagai integer (pembagian integer).'],
    hints: ['`let penduduk: u64 = 15_386_640;`', '`let penduduk_desimal: f64 = 15_386_640.0;` lalu bagi `1_000_000.0`.', 'Rata-rata integer: `penduduk / 33`.'],
    ref: R`fn main() {
    let penduduk: u64 = 15_386_640;
    let penduduk_desimal: f64 = 15_386_640.0;
    let juta = penduduk_desimal / 1_000_000.0;
    let per_wilayah = penduduk / 33;
    println!("Penduduk: {penduduk}");
    println!("Dalam juta: {juta:.2}");
    println!("Rata-rata per wilayah: {per_wilayah}");
}`,
    keluaran: 'Penduduk: 15386640\nDalam juta: 15.39\nRata-rata per wilayah: 466261',
    wajib: [[R`:\s*u64`, 'Memakai type `u64`'], [R`_`, 'Memakai garis bawah pada angka besar']],
    panduan: ['Buat dua variable: `u64` dan `f64`.', 'Hitung `juta` dari versi desimal.', 'Hitung `per_wilayah` dari versi integer, lalu cetak tiga baris.'],
  }),
];

/* ------------------------------------------------------------------ */
/* Materi 5: mut & assignment                                           */
/* ------------------------------------------------------------------ */
const M5: BlokMateri[] = [
  ...tujuan(
    'Memahami mengapa variable Rust immutable secara bawaan.',
    'Membuat variable yang bisa diubah dengan `let mut`.',
    'Memakai assignment `=` dan compound assignment `+=`, `-=`, `*=`, `/=`, `%=`.',
  ),
  ...ambil('rs-102-variabel', 'let: variable yang tidak bisa diubah', 'let mut: variable yang boleh berubah'),
  ...ambil('rs-108-operator', 'Assignment gabungan => Compound assignment'),
  kodeMentah('Saldo yang berubah', R`fn main() {
    let mut saldo = 100_000;
    println!("Awal: {saldo}");
    saldo += 50_000;
    println!("Setelah setor: {saldo}");
    saldo -= 30_000;
    println!("Setelah tarik: {saldo}");
}`),
  p('Perhatikan: `let` hanya ditulis **sekali**, saat variable dibuat. Sesudahnya, cukup tulis nama variable dan operator assignment. Kalau kamu menulis `let` lagi, kamu membuat variable baru (ini disebut shadowing dan dibahas di materi berikutnya).'),
  h('Type tidak bisa berubah'),
  p('`mut` mengizinkan **nilai** berubah, tetapi **type**-nya tetap. Variable yang dibuat dengan angka integer tidak bisa diisi teks atau angka desimal.'),
  kodeMentah('Ditolak: mengganti type lewat assignment', R`fn main() {
    let mut jumlah = 10;
    jumlah = "sepuluh";
    println!("{jumlah}");
}`),
  ...ambil('rs-102-variabel', 'Error variable yang paling sering'),
  ...ambil('rs-102-variabel', 'Pendalaman: filosofi immutable secara bawaan'),
  ...ambil('rs-108-operator', 'Pendalaman: overflow saat berhitung'),
  ...ringkasan(
    'Variable immutable secara bawaan; tambahkan `mut` bila nilainya perlu berubah.',
    '`x += 5` sama dengan `x = x + 5`. Begitu pula `-=`, `*=`, `/=`, `%=`.',
    '`let` hanya ditulis saat variable dibuat.',
    'Nilai boleh berubah, type tidak.',
  ),
];

const T5: Task[] = [
  task({
    id: 'rs-l1-5-1', title: 'Saldo tabungan',
    brief: ['Saldo awal `200000`. Setor `75000`, lalu tarik `50000`.', 'Cetak saldo setelah setiap tahap.'],
    hints: ['`let mut saldo = 200_000;`', '`saldo += 75_000;` lalu `saldo -= 50_000;`'],
    ref: R`fn main() {
    let mut saldo = 200_000;
    println!("Saldo awal: {saldo}");
    saldo += 75_000;
    println!("Setelah setor: {saldo}");
    saldo -= 50_000;
    println!("Setelah tarik: {saldo}");
}`,
    keluaran: 'Saldo awal: 200000\nSetelah setor: 275000\nSetelah tarik: 225000',
    wajib: [[R`let\s+mut\s+saldo`, 'Variable `saldo` dibuat dengan `let mut`'], [R`\+=`, 'Memakai `+=`'], [R`-=`, 'Memakai `-=`']],
    panduan: ['Buat `saldo` dengan `let mut`.', 'Cetak, ubah dengan `+=`, cetak lagi.', 'Ubah dengan `-=` dan cetak sekali lagi.'],
  }),
  task({
    id: 'rs-l1-5-2', title: 'Perbaiki: variable tidak mut',
    brief: ['Program awal ditolak compiler. Perbaiki tanpa mengubah urutan perintahnya.'],
    hints: ['Baca pesan error: compiler menyarankan sesuatu di baris `help:`.', 'Variable yang diubah harus dibuat dengan `let mut`.'],
    starter: R`fn main() {
    let peserta = 30;
    println!("Peserta terdaftar: {peserta}");
    peserta += 5;
    println!("Peserta hadir: {peserta}");
}
`,
    ref: R`fn main() {
    let mut peserta = 30;
    println!("Peserta terdaftar: {peserta}");
    peserta += 5;
    println!("Peserta hadir: {peserta}");
}`,
    keluaran: 'Peserta terdaftar: 30\nPeserta hadir: 35',
    panduan: ['Jalankan dan baca pesan error E0384.', 'Tambahkan satu kata di baris `let`.'],
  }),
  task({
    id: 'rs-l1-5-3', title: 'Giliran piket berputar',
    kasus: 'Tiga orang bergiliran piket: pagi, siang, malam. Minggu depan semua bergeser satu: yang siang pindah ke pagi, yang malam ke siang, yang pagi ke malam.',
    brief: ['Variable `pagi` = `"Ani"`, `siang` = `"Budi"`, `malam` = `"Cici"`, ketiganya `mut`.', 'Geser memakai variable bantu `sementara`, lalu cetak sebelum dan sesudah.'],
    hints: ['Simpan dulu yang akan tertimpa: `let sementara = pagi;`', 'Lalu `pagi = siang;`, `siang = malam;`, `malam = sementara;`'],
    ref: R`fn main() {
    let mut pagi = "Ani";
    let mut siang = "Budi";
    let mut malam = "Cici";
    println!("Minggu ini: {pagi}, {siang}, {malam}");
    let sementara = pagi;
    pagi = siang;
    siang = malam;
    malam = sementara;
    println!("Minggu depan: {pagi}, {siang}, {malam}");
}`,
    keluaran: 'Minggu ini: Ani, Budi, Cici\nMinggu depan: Budi, Cici, Ani',
    wajib: [[R`let\s+sementara\s*=\s*pagi`, 'Memakai variable bantu `sementara`']],
    panduan: ['Buat tiga variable `mut` dan cetak.', 'Simpan `pagi` ke `sementara` agar tidak hilang.', 'Geser: `pagi = siang`, `siang = malam`, `malam = sementara`, lalu cetak.'],
  }),
  task({
    id: 'rs-l1-5-4', title: 'Bunga tiga tahun',
    brief: ['Modal `1000000.0` (f64) berbunga 5% per tahun.', 'Kalikan dengan `1.05` sebanyak tiga kali memakai `*=`, dan cetak nilainya setiap tahun dengan dua desimal.'],
    hints: ['`modal *= 1.05;`', 'Belum ada perulangan di materi ini, jadi tulis tiga kali.'],
    ref: R`fn main() {
    let mut modal = 1_000_000.0;
    modal *= 1.05;
    println!("Tahun 1: {modal:.2}");
    modal *= 1.05;
    println!("Tahun 2: {modal:.2}");
    modal *= 1.05;
    println!("Tahun 3: {modal:.2}");
}`,
    keluaran: 'Tahun 1: 1050000.00\nTahun 2: 1102500.00\nTahun 3: 1157625.00',
    wajib: [[R`\*=`, 'Memakai `*=`']],
    panduan: ['Buat `modal` dengan `let mut` dan nilai desimal.', 'Ulangi tiga kali: `*=` lalu cetak.'],
  }),
  task({
    id: 'rs-l1-5-5', title: 'Jam digital',
    brief: ['Variable `sisa` berisi `3725` detik dan boleh berubah.', 'Hitung jam, lalu kurangi `sisa` dengan `%=`, hitung menit, kurangi lagi, dan sisanya adalah detik.'],
    hints: ['`let jam = sisa / 3600;` lalu `sisa %= 3600;`', '`let menit = sisa / 60;` lalu `sisa %= 60;`'],
    ref: R`fn main() {
    let mut sisa = 3725;
    let jam = sisa / 3600;
    sisa %= 3600;
    let menit = sisa / 60;
    sisa %= 60;
    println!("{jam} jam {menit} menit {sisa} detik");
}`,
    keluaran: '1 jam 2 menit 5 detik',
    wajib: [[R`%=`, 'Memakai `%=`']],
    panduan: ['Buat `sisa` dengan `let mut`.', 'Ambil jam dengan pembagian 3600, lalu `sisa %= 3600`.', 'Ambil menit dengan pembagian 60, lalu `sisa %= 60`, lalu cetak.'],
  }),
];

/* ------------------------------------------------------------------ */
/* Materi 6: block, scope & shadowing                                   */
/* ------------------------------------------------------------------ */
const M6: BlokMateri[] = [
  ...tujuan(
    'Memahami block `{ ... }` dan scope (umur) sebuah variable.',
    'Memakai block sebagai expression yang menghasilkan nilai.',
    'Memakai shadowing: `let` ulang dengan nama yang sama.',
    'Membedakan shadowing dengan `mut`.',
  ),
  ...ambil('rs-102-variabel', 'Scope: sampai kapan variable hidup?'),
  h('Block juga menghasilkan nilai'),
  p('Block bukan hanya pembatas scope. Di Rust, block adalah **expression**: ia menghasilkan nilai, yaitu nilai dari baris terakhirnya **tanpa titik koma**. Ini cara rapi untuk menghitung sesuatu dengan beberapa variable bantu yang langsung hilang setelah selesai.'),
  kodeMentah('Block sebagai expression', R`fn main() {
    let luas = {
        let panjang = 8;
        let lebar = 5;
        panjang * lebar
    };
    println!("Luas: {luas}");
}`),
  p('Perhatikan tiga hal: baris `panjang * lebar` tidak diakhiri titik koma (karena itulah nilainya), ada titik koma setelah kurung kurawal penutup (karena keseluruhan `let luas = { ... };` adalah satu statement), dan `panjang` serta `lebar` tidak bisa dipakai lagi di luar block.'),
  awas('Kalau kamu menulis `panjang * lebar;` dengan titik koma, block menghasilkan `()` (unit, artinya "tidak ada nilai") dan `println!` akan ditolak compiler karena `()` tidak bisa dicetak dengan `{}`.'),
  ...ambil('rs-102-variabel', 'Shadowing: nama sama, variable baru'),
  h('Shadowing di dalam block'),
  kodeMentah('Shadowing sementara', R`fn main() {
    let x = 5;
    {
        let x = x * 2;
        println!("Di dalam block: {x}");
    }
    println!("Di luar block: {x}");
}`),
  p('Di dalam block, `x` baru (bernilai 10) menutupi `x` lama. Begitu block selesai, `x` baru hilang dan `x` lama terlihat lagi, masih bernilai 5. Dengan `mut`, perubahan akan tetap terasa setelah block selesai; dengan shadowing, tidak.'),
  ...ambil('rs-102-variabel', 'Pendalaman: shadowing bukan mengubah variable', 'Pendalaman: scope adalah janji tentang umur', 'Pendalaman: urutan penulisan dan inisialisasi'),
  ...ringkasan(
    'Variable hidup sampai kurung kurawal penutup block tempat ia dibuat.',
    'Block adalah expression; nilainya dari baris terakhir tanpa titik koma.',
    'Shadowing (`let x = ...` lagi) membuat variable baru; boleh beda type.',
    'Shadowing di dalam block hanya berlaku sampai block selesai.',
  ),
];

const T6: Task[] = [
  task({
    id: 'rs-l1-6-1', title: 'Harga naik dua kali',
    brief: ['Buat `harga` berisi `12000`.', 'Dengan **shadowing** (bukan `mut`), naikkan harga menjadi dua kali lipat, lalu tambah `500` biaya kemasan. Cetak setiap tahap.'],
    hints: ['`let harga = harga * 2;`', 'Jangan pakai `mut` di task ini.'],
    ref: R`fn main() {
    let harga = 12_000;
    println!("Harga dasar: {harga}");
    let harga = harga * 2;
    println!("Dua porsi: {harga}");
    let harga = harga + 500;
    println!("Dengan kemasan: {harga}");
}`,
    keluaran: 'Harga dasar: 12000\nDua porsi: 24000\nDengan kemasan: 24500',
    wajib: [[R`let\s+harga[\s\S]*let\s+harga[\s\S]*let\s+harga`, 'Memakai `let harga` tiga kali (shadowing)'], [R`(?<![\s\S])(?![\s\S]*\bmut\b)`, 'Tidak memakai `mut`']],
    panduan: ['Buat `harga` dan cetak.', 'Tulis `let harga = harga * 2;` lalu cetak.', 'Tulis `let harga = harga + 500;` lalu cetak.'],
  }),
  task({
    id: 'rs-l1-6-2', title: 'Luas dari block',
    brief: ['Hitung keliling persegi panjang dengan block expression: di dalam block buat `panjang = 12` dan `lebar = 7`, hasil block adalah `2 * (panjang + lebar)`.', 'Simpan hasil block ke variable `keliling` dan cetak.'],
    hints: ['`let keliling = { ... };`', 'Baris terakhir block tanpa titik koma.'],
    ref: R`fn main() {
    let keliling = {
        let panjang = 12;
        let lebar = 7;
        2 * (panjang + lebar)
    };
    println!("Keliling: {keliling}");
}`,
    keluaran: 'Keliling: 38',
    wajib: [[R`let\s+keliling\s*=\s*\{`, 'Nilai `keliling` berasal dari block']],
    panduan: ['Tulis `let keliling = {` lalu dua variable di dalamnya.', 'Baris terakhir block adalah rumus tanpa titik koma.', 'Tutup dengan `};` lalu cetak.'],
  }),
  task({
    id: 'rs-l1-6-3', title: 'Perbaiki: variable di luar scope',
    brief: ['Program awal ditolak karena memakai variable setelah scope-nya berakhir.', 'Perbaiki dengan menjadikan block sebagai expression yang mengembalikan `diskon`, sehingga output sesuai.'],
    hints: ['`let diskon = { ... };`', 'Atau pindahkan perhitungan ke luar block. Yang penting output sama.'],
    starter: R`fn main() {
    let harga = 80_000;
    {
        let diskon = harga / 10;
    }
    println!("Diskon: {diskon}");
}
`,
    ref: R`fn main() {
    let harga = 80_000;
    let diskon = harga / 10;
    println!("Diskon: {diskon}");
}`,
    keluaran: 'Diskon: 8000',
    panduan: ['Baca pesan error E0425: `diskon` tidak ditemukan di scope itu.', 'Buat `diskon` di luar block agar masih hidup saat dicetak.'],
  }),
  task({
    id: 'rs-l1-6-4', title: 'Di dalam dan di luar block',
    brief: ['Buat `suhu` berisi `30`.', 'Di dalam block, shadow `suhu` menjadi `suhu + 5` dan cetak. Setelah block, cetak `suhu` lagi.'],
    hints: ['Contoh "Shadowing sementara" di materi hampir sama.'],
    ref: R`fn main() {
    let suhu = 30;
    {
        let suhu = suhu + 5;
        println!("Siang hari: {suhu}");
    }
    println!("Pagi hari: {suhu}");
}`,
    keluaran: 'Siang hari: 35\nPagi hari: 30',
    wajib: [[R`\{\s*let\s+suhu`, 'Shadowing `suhu` di dalam block']],
    panduan: ['Buat `suhu`.', 'Buka block `{`, shadow `suhu`, cetak, tutup block `}`.', 'Cetak `suhu` setelah block.'],
  }),
  task({
    id: 'rs-l1-6-5', title: 'Gram menjadi kilogram',
    brief: ['Buat `berat` berisi `2750` (gram, integer).', 'Shadow `berat` menjadi `f64` dengan menulis ulang nilainya sebagai desimal dari perhitungan di dalam block: `let berat = { let gram = 2750.0; gram / 1000.0 };`. Cetak keduanya.'],
    hints: ['Shadowing boleh mengganti type: dari integer menjadi `f64`.', 'Cetak `berat` pertama sebelum di-shadow.'],
    ref: R`fn main() {
    let berat = 2750;
    println!("{berat} gram");
    let berat = {
        let gram = 2750.0;
        gram / 1000.0
    };
    println!("{berat} kilogram");
}`,
    keluaran: '2750 gram\n2.75 kilogram',
    wajib: [[R`let\s+berat\s*=\s*\{`, 'Shadowing `berat` dengan block']],
    panduan: ['Buat `berat` integer dan cetak.', 'Shadow dengan block yang menghasilkan `f64`.', 'Cetak lagi.'],
  }),
];

/* ------------------------------------------------------------------ */
/* Materi 7: const, bool, char, conversion                              */
/* ------------------------------------------------------------------ */
const M7: BlokMateri[] = [
  ...tujuan(
    'Membuat constant dengan `const` dan tahu bedanya dengan `let`.',
    'Mengenal type `bool` dan `char`.',
    'Mengubah type angka secara eksplisit dengan `as`.',
    'Mengenal batas nilai type angka seperti `u8::MAX`.',
  ),
  ...ambil('rs-102-variabel', 'const: constant'),
  kodeMentah('const di luar function', R`const PPN: f64 = 0.11;
const NAMA_TOKO: &str = "Toko Maju";

fn main() {
    let harga = 50_000.0;
    let pajak = harga * PPN;
    println!("{NAMA_TOKO}");
    println!("Pajak: {pajak:.0}");
}`),
  p('`&str` pada `NAMA_TOKO` adalah type untuk teks seperti `"Toko Maju"`. Untuk sekarang cukup hafal: constant teks ditulis dengan type `&str`. Arti tanda `&` dijelaskan saat belajar ownership.'),
  ...ambil('rs-103-tipe', 'bool', 'char dan string berbeda'),
  h('Conversion dengan as'),
  p('Rust **tidak pernah** mengubah type angka secara diam-diam. `i32` tidak bisa langsung dibagi dengan `f64`. Kalau kamu memang ingin mengubahnya, tulis `as` diikuti type tujuan: `jumlah as f64`.'),
  kodeMentah('Rata-rata dari integer', R`fn main() {
    let total_nilai = 425;
    let jumlah_siswa = 6;
    let rata = total_nilai as f64 / jumlah_siswa as f64;
    println!("Rata-rata: {rata:.2}");
}`),
  p('Arah sebaliknya juga bisa: `3.99 as i32` menghasilkan `3` (pecahan dibuang, tidak dibulatkan). Hati-hati saat mengubah ke type yang lebih kecil: `300 as u8` menghasilkan `44`, karena `u8` hanya muat 0 sampai 255.'),
  ...ambil('rs-103-tipe', 'Overflow'),
  kodeMentah('Batas setiap type', R`fn main() {
    println!("u8  : {} sampai {}", u8::MIN, u8::MAX);
    println!("i8  : {} sampai {}", i8::MIN, i8::MAX);
    println!("i32 : {} sampai {}", i32::MIN, i32::MAX);
}`),
  ...ambil('rs-102-variabel', 'Pendalaman: bolehkah variable ditulis di luar function?', 'Pendalaman: const, nilai yang di-copy ke setiap tempat pemakaian', 'Pendalaman: static, satu kotak dengan satu alamat', 'Pendalaman: bagaimana membuat global variable yang bisa diubah?', 'Pendalaman: cara Rust yang dianjurkan adalah tidak memakai global'),
  ...ambil('rs-103-tipe', 'Pendalaman: char adalah Unicode, bukan byte', 'Pendalaman: mengapa conversion harus eksplisit'),
  ...ringkasan(
    '`const NAMA: TYPE = nilai;` boleh di luar function; type wajib ditulis; nama SCREAMING_SNAKE_CASE.',
    '`bool` hanya `true` atau `false`. `char` ditulis dengan kutip tunggal dan bisa berisi huruf apa pun termasuk emoji.',
    '`as` mengubah type angka secara eksplisit; ke integer, pecahan dibuang.',
    'Setiap type angka punya batas: `u8::MAX` = 255, `i32::MAX` = 2147483647.',
  ),
];

const T7: Task[] = [
  task({
    id: 'rs-l1-7-1', title: 'Batas kecepatan',
    brief: ['Buat constant `BATAS_KECEPATAN` bertype `u32` bernilai `80` di luar `main`.', 'Buat variable `kecepatan` berisi `95`, hitung kelebihannya, lalu cetak.'],
    hints: ['`const BATAS_KECEPATAN: u32 = 80;` ditulis di atas `fn main`.', 'Agar type-nya cocok, buat `let kecepatan: u32 = 95;`.'],
    ref: R`const BATAS_KECEPATAN: u32 = 80;

fn main() {
    let kecepatan: u32 = 95;
    let lebih = kecepatan - BATAS_KECEPATAN;
    println!("Batas: {BATAS_KECEPATAN} km/jam");
    println!("Kelebihan: {lebih} km/jam");
}`,
    keluaran: 'Batas: 80 km/jam\nKelebihan: 15 km/jam',
    wajib: [[R`^const\s+BATAS_KECEPATAN\s*:\s*u32`, 'Constant `BATAS_KECEPATAN: u32` di luar function']],
    panduan: ['Tulis constant di baris paling atas.', 'Di `main`, buat `kecepatan: u32`.', 'Hitung selisih dan cetak dua baris.'],
  }),
  task({
    id: 'rs-l1-7-2', title: 'Status akun',
    brief: ['Buat tiga variable `bool`: `aktif` (`true`), `admin` (`false`), `terverifikasi` (`true`).', 'Cetak ketiganya.'],
    hints: ['`let aktif = true;`', '`bool` dicetak sebagai `true` atau `false`.'],
    ref: R`fn main() {
    let aktif = true;
    let admin = false;
    let terverifikasi = true;
    println!("Aktif: {aktif}");
    println!("Admin: {admin}");
    println!("Terverifikasi: {terverifikasi}");
}`,
    keluaran: 'Aktif: true\nAdmin: false\nTerverifikasi: true',
    wajib: [[R`\bfalse\b`, 'Memakai nilai `false`']],
    panduan: ['Buat tiga variable `bool`.', 'Cetak satu per baris.'],
  }),
  task({
    id: 'rs-l1-7-3', title: 'Huruf dan simbol',
    brief: ['Buat variable `char`: `nilai` berisi `\'A\'`, `mata_uang` berisi `\'€\'`, dan `hati` berisi `\'❤\'`.', 'Cetak satu baris berisi ketiganya.'],
    hints: ['`char` memakai kutip tunggal: `\'A\'`.', '`char` di Rust adalah Unicode, jadi simbol juga boleh.'],
    ref: R`fn main() {
    let nilai = 'A';
    let mata_uang = '€';
    let hati = '❤';
    println!("Nilai {nilai}, harga dalam {mata_uang}, terima kasih {hati}");
}`,
    keluaran: 'Nilai A, harga dalam €, terima kasih ❤',
    wajib: [[R`=\s*'.'`, 'Memakai literal `char` dengan kutip tunggal']],
    panduan: ['Buat tiga variable dengan kutip tunggal.', 'Cetak satu kalimat memakai ketiganya.'],
  }),
  task({
    id: 'rs-l1-7-4', title: 'Persentase dari integer',
    brief: ['Responden yang sudah mengisi survei: `347` dari target `500` (keduanya integer).', 'Ubah ke `f64` dengan `as`, hitung persentasenya, cetak dengan satu desimal.'],
    hints: ['`terisi as f64 / target as f64 * 100.0`', '`{persen:.1}`'],
    ref: R`fn main() {
    let terisi = 347;
    let target = 500;
    let persen = terisi as f64 / target as f64 * 100.0;
    println!("Progres: {terisi}/{target} ({persen:.1}%)");
}`,
    keluaran: 'Progres: 347/500 (69.4%)',
    wajib: [[R`\bas\s+f64`, 'Memakai `as f64`']],
    panduan: ['Buat dua variable integer.', 'Hitung `persen` dengan `as f64` pada keduanya.', 'Cetak dengan `{persen:.1}` dan tanda persen.'],
  }),
  task({
    id: 'rs-l1-7-5', title: 'Tugas modul: struk belanja', minutes: 20, tugas: true,
    kasus: 'Kamu membuat struk sederhana untuk warung. Semua yang sudah dipelajari di modul ini dipakai di sini.',
    brief: [
      'Constant: `NAMA_WARUNG: &str = "Warung Bu Tini"` dan `PPN: f64 = 0.11`.',
      'Dua barang: nasi `3` porsi × `15000`, teh `3` gelas × `5000` (integer).',
      'Hitung `subtotal` dengan variable `mut` yang ditambah per barang (`+=`).',
      'Ubah `subtotal` ke `f64` dengan `as`, hitung pajak dan total, cetak tanpa desimal (`:.0`).',
      'Baris pemisah memakai 20 tanda `=`. Ada satu baris kosong sesudah nama warung.',
    ],
    hints: ['`let mut subtotal = 0;` lalu `subtotal += 3 * 15_000;`', '`let pajak = subtotal as f64 * PPN;`', 'Baris kosong: `println!();`'],
    ref: R`const NAMA_WARUNG: &str = "Warung Bu Tini";
const PPN: f64 = 0.11;

fn main() {
    let mut subtotal = 0;
    let nasi = 3 * 15_000;
    subtotal += nasi;
    let teh = 3 * 5_000;
    subtotal += teh;
    let pajak = subtotal as f64 * PPN;
    let total = subtotal as f64 + pajak;
    println!("{NAMA_WARUNG}");
    println!();
    println!("Nasi x3     : {nasi}");
    println!("Teh x3      : {teh}");
    println!("====================");
    println!("Subtotal    : {subtotal}");
    println!("PPN 11%     : {pajak:.0}");
    println!("Total       : {total:.0}");
}`,
    keluaran: 'Warung Bu Tini\n\nNasi x3     : 45000\nTeh x3      : 15000\n====================\nSubtotal    : 60000\nPPN 11%     : 6600\nTotal       : 66600',
    wajib: [[R`^const\s+PPN\s*:\s*f64`, 'Constant `PPN: f64`'], [R`let\s+mut\s+subtotal`, '`subtotal` dibuat dengan `let mut`'], [R`subtotal\s*\+=`, 'Memakai `subtotal +=`'], [R`\bas\s+f64`, 'Memakai `as f64`']],
    panduan: ['Tulis dua constant di atas `fn main`.', 'Hitung harga tiap barang, tambahkan ke `subtotal` dengan `+=`.', 'Hitung pajak dan total dengan `as f64`.', 'Cetak struk baris demi baris, cocokkan spasi sebelum titik dua.'],
  }),
];

export const RS_L1_LANGKAH = modulTask({
  id: 'rs-langkah', bahasa: 'rust', level: 1, track: 'fondasi',
  judul: 'Langkah pertama: output, variable & angka',
  ringkas: 'Benar-benar dari nol: program pertama, mencetak teks, variable, angka dan aritmetika, mut, scope dan shadowing, const, bool, char, dan conversion. Setiap materi punya 5 task yang hanya memakai hal yang sudah diajarkan.',
  ujian: [
    { tanya: 'Function apa yang pertama kali dijalankan saat program Rust dimulai?', opsi: ['`start`', '`main`', '`run`', 'Function paling atas di file'], jawab: 1, alasan: 'Program Rust selalu dimulai dari `fn main()`.' },
    { tanya: 'Apa arti tanda seru pada `println!`?', opsi: ['Teksnya dicetak tebal', '`println!` adalah macro', 'Perintah wajib dijalankan', 'Menandai error'], jawab: 1, alasan: 'Tanda `!` menandakan macro. Macro bisa menerima jumlah isian yang berbeda-beda.' },
    { tanya: 'Bagaimana mencetak baris kosong menurut gaya yang dianjurkan Clippy?', opsi: ['`println!("")`', '`println!()`', '`print!("\\n\\n")`', '`println!(" ")`'], jawab: 1, alasan: '`println!()` tanpa isi mencetak baris kosong. `println!("")` memicu warning Clippy.' },
    { tanya: 'Apa output dari `print!("A"); print!("B"); println!("C");`?', opsi: ['Tiga baris: A, B, C', 'Satu baris: ABC', 'Dua baris: AB dan C', 'Error compile'], jawab: 1, alasan: '`print!` tidak pindah baris, jadi ketiganya berada di satu baris.' },
    { tanya: 'Bagaimana menulis satu backslash di dalam string?', opsi: ['`"\\"`', '`"\\\\"`', '`"/"`', '`"\\b"`'], jawab: 1, alasan: 'Backslash adalah awal escape sequence, jadi satu backslash ditulis `\\\\`.' },
    { tanya: 'Apa output `println!("{x:?}")` bila `let x = "hai";`?', opsi: ['hai', '"hai"', '{x:?}', "'hai'"], jawab: 1, alasan: 'Format Debug menampilkan string beserta tanda kutip gandanya.' },
    { tanya: 'Apa yang terjadi pada kode berikut?', kode: 'fn main() {\n    let n = 1;\n    n += 1;\n}', opsi: ['n menjadi 2', 'Ditolak compiler: n tidak mut', 'Program panic saat dijalankan', 'n tetap 1 tanpa pesan'], jawab: 1, alasan: 'Variable immutable secara bawaan. Tulis `let mut n = 1;`.' },
    { tanya: 'Berapa hasil `17 / 5` dan `17 % 5` untuk integer?', opsi: ['3.4 dan 0', '3 dan 2', '4 dan 3', '3 dan 3'], jawab: 1, alasan: 'Pembagian integer membuang pecahan (3), remainder-nya 2.' },
    { tanya: 'Mengapa `let rata = total / 3;` dengan `total: f64` ditolak?', opsi: ['Rust melarang pembagian `f64`', '`3` adalah integer, sedangkan `total` adalah `f64`', 'Nama variable salah', 'Harus memakai `mut`'], jawab: 1, alasan: 'Kedua sisi operator harus ber-type sama. Tulis `3.0`.' },
    { tanya: 'Apa output `println!("{:.2}", 2.0 / 3.0);`?', opsi: ['0.66', '0.67', '0.666', '1'], jawab: 1, alasan: '`:.2` menampilkan dua angka di belakang koma dengan pembulatan: 0.666... menjadi 0.67.' },
    { tanya: 'Berapa nilai `x` yang dicetak terakhir?', kode: 'let x = 4;\n{\n    let x = x * 10;\n}\nprintln!("{x}");', opsi: ['40', '4', 'Error: x sudah ada', '0'], jawab: 1, alasan: 'Shadowing di dalam block hanya berlaku sampai block selesai.' },
    { tanya: 'Apa nilai `luas` berikut?', kode: 'let luas = {\n    let p = 3;\n    let l = 4;\n    p * l\n};', opsi: ['12', '()', '7', 'Error karena tidak ada return'], jawab: 0, alasan: 'Block adalah expression; nilainya dari baris terakhir tanpa titik koma.' },
    { tanya: 'Mana penulisan constant yang benar?', opsi: ['`const pajak = 0.11;`', '`const PAJAK: f64 = 0.11;`', '`let const PAJAK = 0.11;`', '`const PAJAK = 0.11;`'], jawab: 1, alasan: 'Constant wajib diberi type, dan namanya ditulis SCREAMING_SNAKE_CASE.' },
    { tanya: 'Berapa hasil `3.99 as i32`?', opsi: ['4', '3', '3.99', 'Error compile'], jawab: 1, alasan: 'Conversion desimal ke integer dengan `as` membuang pecahan, tidak membulatkan.' },
    { tanya: 'Mana literal `char` yang benar?', opsi: ['`"A"`', "`'A'`", "`'AB'`", '`A`'], jawab: 1, alasan: '`char` ditulis dengan kutip tunggal dan berisi tepat satu karakter Unicode.' },
  ],
}, [
  { id: 'rs-l1-m1', judul: 'Program pertama: fn main & println!', ringkas: 'Struktur program Rust paling sederhana dan cara mencetak baris.', ajarkan: ['fn', 'println!'], materi: M1, task: T1 },
  { id: 'rs-l1-m2', judul: 'Teks: print!, escape sequence & comment', ringkas: 'Menyusun satu baris dari beberapa bagian, karakter khusus di string, comment, dan stderr.', ajarkan: ['print!', 'eprintln!', 'eprint!'], materi: M2, task: T2 },
  { id: 'rs-l1-m3', judul: 'Variable dengan let & placeholder', ringkas: 'Menyimpan nilai dengan nama dan menyisipkannya ke teks.', ajarkan: ['let'], materi: M3, task: T3 },
  { id: 'rs-l1-m4', judul: 'Angka & aritmetika', ringkas: 'Integer dan desimal, operator hitung, remainder, dan format angka.', ajarkan: ['i32', 'i64', 'u32', 'u64', 'f64', '%'], materi: M4, task: T4 },
  { id: 'rs-l1-m5', judul: 'mut & compound assignment', ringkas: 'Variable yang nilainya boleh berubah.', ajarkan: ['mut', '+=', '-=', '*=', '/=', '%='], materi: M5, task: T5 },
  { id: 'rs-l1-m6', judul: 'Block, scope & shadowing', ringkas: 'Umur variable, block sebagai expression, dan let ulang dengan nama sama.', ajarkan: [], materi: M6, task: T6 },
  { id: 'rs-l1-m7', judul: 'const, bool, char & conversion as', ringkas: 'Constant, nilai benar-salah, karakter, dan mengubah type angka.', ajarkan: ['const', 'bool', 'char', 'true', 'false', 'as', 'u8', 'i8', 'i16', 'u16', 'f32', 'usize', 'isize', 'str', '&', 'u8::MAX', 'u8::MIN', 'i8::MAX', 'i8::MIN', 'i32::MAX', 'i32::MIN'], materi: M7, task: T7 },
]);
