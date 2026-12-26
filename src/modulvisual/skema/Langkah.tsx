/** Skema modul Python pertama: satu komponen per materi (py-l1-m1 sampai py-l1-m6). */
import { Judul, Kirim, Kode, Kotak, Layar, Panah, Simpul, T, TB, W, lebar, type Rupa } from './alat';
import { Skema, type Gambar, type IsiSkema, type Pilih } from './Skema';

const yKode = (y: number, n: number) => y + 7 + (n - 1) * TB + 11;
/** Daftar baris: kode di kiri, hasil di kanan. */
function Tabel({ y, kolom, isi, n, x = [12, 176, 290], tinggi = 34 }: { y: number; kolom: string[]; isi: { s: [string, string, string?]; rupa?: Rupa }[]; n: number; x?: number[]; tinggi?: number }) {
  return (
    <>
      {kolom.map((k, i) => <Judul key={k} x={x[i]!} y={y}>{k}</Judul>)}
      {isi.map((b, i) => {
        const yy = y + 10 + i * tinggi, on = i < n;
        return (
          <g key={i}>
            <Kotak x={x[0]!} y={yy} isi={b.s[0]} on={on} rupa="muda" s={12.5} />
            <Panah d={`M${x[0]! + lebar(b.s[0], 12.5) + 21} ${yy + 13}H${x[1]! - 5}`} on={on} t={0.25} />
            <Kotak x={x[1]!} y={yy} isi={b.s[1]} on={on} d={0.6} rupa={b.rupa ?? 'kuning'} s={12.5} />
            {b.s[2] && <T x={x[2]!} y={yy + 17} on={on} d={0.8} s={12} c={W.redup}>{b.s[2]}</T>}
          </g>
        );
      })}
    </>
  );
}

/* ---------- Materi 1: print ---------- */
const M1: IsiSkema = (t) => {
  const A = t(['Baris pertama', 'Baris kedua', 'Selesai'], ['First line', 'Second line', 'Done']);
  const dua = t('Dua', 'Two'), satu = t('Satu', 'One');
  const teks = t('Halo, dunia!', 'Hello, world!'), str = `"${teks}"`, wS = lebar(str) + 16, x0 = (400 - (57 + 22 + wS + 22 + 12)) / 2, xS = x0 + 57 + 22 + 8, xT = xS + wS + 4;
  return [
    { nama: t('Program dibaca dari atas ke bawah', 'A program is read from top to bottom'), langkah: [
      t('Program ini punya empat baris. **Interpreter** membacanya satu per satu, mulai dari baris 1.', 'This program has four lines. The **interpreter** reads them one at a time, starting at line 1.'),
      t('Baris 1 dijalankan. Teksnya langsung muncul di output.', 'Line 1 runs. Its text appears in the output right away.'),
      t('Baris 2 menyusul di bawahnya, karena setiap `print()` diakhiri pindah baris.', 'Line 2 follows underneath, because every `print()` ends with a new line.'),
      t('`print()` tanpa isi tetap mencetak sesuatu: satu **baris kosong**.', '`print()` with nothing inside still prints something: one **blank line**.'),
      t('Baris 4 dicetak terakhir. Kalau urutan kodenya ditukar, urutan output ikut berubah.', 'Line 4 prints last. Swap the lines of code and the order of the output changes too.'),
    ], lukis: (k) => <>
      <Kode baris={[`print("${A[0]}")`, `print("${A[1]}")`, 'print()', `print("${A[2]}")`]} aktif={k || undefined} />
      {k > 0 && <Kirim key={k} dari={[205, yKode(10, k)]} ke={[120, 157 + (k - 1) * 19]} />}
      <Layar y={122} h={118} baris={[A[0]!, A[1]!, '', A[2]!]} n={k} />
      <T x={24} y={195} on={k >= 3} d={0.35} s={12} c={W.redup}>{t('(baris kosong)', '(blank line)')}</T>
      <Simpul on={k === 4} teks={t('urutan kode = urutan output', 'order of code = order of output')} />
    </> },
    { nama: t('Bagian-bagian print()', 'The parts of print()'), langkah: [
      t('Satu perintah cetak terdiri dari beberapa bagian. Kita buka satu per satu.', 'One print instruction has several parts. Let us take them one by one.'),
      t('`print` adalah **nama function** bawaan Python. Tugasnya menampilkan nilai ke layar.', '`print` is the **name of a function** built into Python. Its job is to show values on the screen.'),
      t('Tanda kurung berarti function-nya **dipanggil**. Tanpa kurung, tidak ada yang dicetak.', 'The parentheses mean the function is **called**. Without them, nothing is printed.'),
      t('Isi di dalam kurung disebut **argument**. Di sini argument-nya sebuah teks, atau **string**.', 'What goes inside the parentheses is called an **argument**. Here it is a piece of text, a **string**.'),
      t('Tanda kutip menandai awal dan akhir string. Kutip itu **tidak ikut tercetak**.', 'The quotes mark where the string starts and ends. They are **not printed**.'),
    ], lukis: (k) => <>
      <Kotak x={x0} y={62} isi="print" rupa={k === 1 ? 'kuning' : 'putih'} h={34} />
      <Kotak x={x0 + 61} y={62} isi="(" w={22} rupa={k === 2 ? 'kuning' : 'putih'} h={34} />
      <Kotak x={xS} y={62} isi={str} w={wS} rupa={k >= 3 ? 'kuning' : 'putih'} h={34} />
      <Kotak x={xT} y={62} isi=")" w={22} rupa={k === 2 ? 'kuning' : 'putih'} h={34} />
      <Panah d={`M${x0 + 27} 40V58`} on={k === 1} /><Judul x={x0} y={32} on={k === 1}>{t('nama function', 'function name')}</Judul>
      <Panah d={`M${x0 + 72} 122V100`} on={k === 2} /><Panah d={`M${xT + 11} 122V100`} on={k === 2} /><T x={200} y={138} a="middle" s={12.5} c={W.redup} sans on={k === 2}>{t('kurung buka dan tutup harus berpasangan', 'opening and closing must come in pairs')}</T>
      <Panah d={`M${xS + wS / 2} 40V58`} on={k === 3} /><Judul x={xS + wS / 2} y={32} a="middle" on={k === 3}>argument (string)</Judul>
      <rect x={xS + 5} y={66} width={12} height={26} rx={3} fill="none" stroke={W.merah} strokeWidth={2} opacity={k === 4 ? 1 : 0} style={{ transition: 'opacity .4s' }} />
      <rect x={xS + wS - 17} y={66} width={12} height={26} rx={3} fill="none" stroke={W.merah} strokeWidth={2} opacity={k === 4 ? 1 : 0} style={{ transition: 'opacity .4s' }} />
      <Panah d={`M${xS + wS / 2} 102V166`} on={k === 4} c={W.biru} />
      <Layar y={172} h={56} baris={[teks]} n={k === 4 ? 1 : 0} />
      <Simpul on={k === 4} teks={t('print(argument) → satu baris output', 'print(argument) → one line of output')} />
    </> },
    { nama: t('Membaca pesan error', 'Reading an error message'), langkah: [
      t('Di baris 2 ada salah ketik: `prin`, bukan `print`.', 'Line 2 has a typo: `prin` instead of `print`.'),
      t('Baris 1 tetap jalan, karena Python belum sampai ke kesalahannya.', 'Line 1 still runs, because Python has not reached the mistake yet.'),
      t('Di baris 2 program **berhenti** dan Python mencetak **traceback**.', 'At line 2 the program **stops** and Python prints a **traceback**.'),
      t('Baca dari baris **paling bawah**: jenis errornya `NameError`, dan nama `prin` tidak dikenal.', 'Read from the **bottom** line: the type is `NameError`, and the name `prin` is unknown.'),
      t('Lalu lihat nomor barisnya, `line 2`. Di sanalah kodenya diperbaiki.', 'Then look at the line number, `line 2`. That is where to fix the code.'),
      t('Setelah `prin` menjadi `print`, kedua baris berjalan.', 'Once `prin` becomes `print`, both lines run.'),
    ], lukis: (k) => { const beres = k === 5; return <>
      <Kode baris={[`print("${satu}")`, `${beres ? 'print' : 'prin'}("${dua}")`]} aktif={k === 0 ? undefined : k === 1 ? 1 : 2} galat={beres ? undefined : 2} />
      <Layar y={80} h={166} baris={beres ? [satu, dua] : [satu, 'Traceback (most recent call last):', '  File "main.py", line 2', `    prin("${dua}")`, '    ^^^^', "NameError: name 'prin' is not defined"]} n={k === 0 ? 0 : k === 1 ? 1 : 6} />
      <rect x={18} y={196} width={300} height={21} rx={4} fill="none" stroke={W.merah} strokeWidth={2} style={{ transition: 'opacity .4s', opacity: k === 3 ? 1 : 0 }} />
      <T x={326} y={211} s={12} b={700} c={W.merah} sans on={k === 3}>{t('① dulu', '① first')}</T>
      <rect x={160} y={139} width={55} height={21} rx={4} fill="none" stroke={W.merah} strokeWidth={2} style={{ transition: 'opacity .4s', opacity: k === 4 ? 1 : 0 }} />
      <T x={222} y={154} s={12} b={700} c={W.merah} sans on={k === 4}>{t('② lalu', '② next')}</T>
      <Simpul on={beres} teks={t('jenis error dulu, lalu nomor baris', 'error type first, then the line number')} />
    </>; } },
  ];
};

/* ---------- Materi 2: sep, end, escape, comment ---------- */
const M2: IsiSkema = (t) => {
  const mu = t('Memuat', 'Loading'), se = t('selesai', 'done');
  const w1 = t('Halo', 'Hello'), w2 = t('Dunia', 'World'), sel = [...w1, '\\', 'n', ...w2], NL = w1.length, U = 25;
  const kode3 = t(['# Luas kamar', 'panjang = 8', '# print("tes")', 'print(panjang * 5)  # meter'], ['# Room area', 'length = 8', '# print("test")', 'print(length * 5)  # meters']);
  const nilai = ['2026', '12', '21'];
  return [
    { nama: t('Pemisah dan akhir baris', 'Separator and line ending'), langkah: [
      t('Tiga argument dipisah koma. Python menaruh sesuatu **di antara** nilai dan **di akhir** baris.', 'Three arguments separated by commas. Python puts something **between** the values and **at the end** of the line.'),
      t('Bawaannya: satu **spasi** di antara nilai, lalu **pindah baris** di akhir.', 'The defaults: one **space** between values, then a **new line** at the end.'),
      t('`sep="-"` mengganti spasi itu menjadi tanda hubung.', '`sep="-"` replaces that space with a hyphen.'),
      t('`end="... "` mengganti pindah baris, jadi kursor **tetap di baris yang sama**.', '`end="... "` replaces the new line, so the cursor **stays on the same line**.'),
      t('`print` berikutnya melanjutkan tepat di tempat kursor berhenti.', 'The next `print` continues exactly where the cursor stopped.'),
    ], lukis: (k) => { const p = k >= 2 ? '-' : '␣'; return <>
      <Kode baris={['print("2026", "12", "21")', 'print("2026", "12", "21", sep="-")', `print("${mu}", end="... ")`, `print("${se}")`]} aktif={k || undefined} />
      {k < 3 ? nilai.map((v, i) => <g key={v}>
        <Kotak x={[70, 151, 217][i]!} y={124} isi={v} rupa="muda" />
        <Kotak x={[122, 188, 254][i]!} y={124} isi={i === 2 ? '↵' : p} w={24} rupa="kuning" on={k > 0} d={0.2 + i * 0.15} />
      </g>) : <>
        <Kotak x={90} y={124} isi={mu} rupa="muda" /><Kotak x={90 + lebar(mu) + 22} y={124} isi="... " rupa="kuning" />
        <Kotak x={90 + lebar(mu) + 74} y={124} isi={se} rupa="muda" on={k === 4} /><Kotak x={96 + lebar(mu + se) + 90} y={124} isi="↵" w={24} rupa="kuning" on={k === 4} d={0.3} />
      </>}
      <Judul x={330} y={141} on={k > 0}>{k === 2 ? 'sep="-"' : k === 3 ? 'end="... "' : ''}</Judul>
      <Layar y={162} h={92} baris={['2026 12 21', '2026-12-21', k === 4 ? `${mu}... ${se}` : `${mu}... ▏`]} n={Math.min(k, 3)} />
      <Simpul on={k === 4} teks={t('sep = di antara nilai, end = di akhir', 'sep = between values, end = at the end')} />
    </>; } },
    { nama: t('Dua tanda, satu karakter', 'Two symbols, one character'), langkah: [
      t(`String di kode ini ditulis dengan ${sel.length} tanda di antara kutipnya.`, `The string in this code is written with ${sel.length} symbols between the quotes.`),
      t('Garis miring terbalik `\\` memberi tahu Python: baca aku **bersama huruf sesudahnya**.', 'The backslash `\\` tells Python: read me **together with the next letter**.'),
      t(`\`\\n\` menjadi **satu** karakter, yaitu pindah baris. Isi string-nya kini ${sel.length - 1} karakter.`, `\`\\n\` becomes **one** character, a new line. The string now holds ${sel.length - 1} characters.`),
      t('Saat dicetak, teks sesudahnya turun ke baris baru.', 'When printed, the text after it drops to a new line.'),
      t('Pola yang sama berlaku untuk **escape sequence** lain: tab, kutip, dan garis miring itu sendiri.', 'The same pattern works for other **escape sequences**: tab, quotes, and the backslash itself.'),
    ], lukis: (k) => { const gabung = k >= 2, jml = gabung ? sel.length - 1 : sel.length, kiri = (400 - jml * U) / 2; return <>
      <Kode baris={[`print("${w1}\\n${w2}")`]} aktif={k ? 1 : undefined} />
      <Judul x={kiri} y={68}>{gabung ? t(`disimpan: ${jml} karakter`, `stored: ${jml} characters`) : t(`ditulis: ${jml} tanda`, `written: ${jml} symbols`)}</Judul>
      {sel.map((c, i) => <Kotak key={i} x={kiri + (gabung && i > NL ? i - 1 : i) * U} y={78} w={U - 3} h={30} isi={gabung && i === NL ? '↵' : c} rupa={i === NL || i === NL + 1 ? (k ? 'kuning' : 'putih') : 'putih'} on={!(gabung && i === NL + 1)} />)}
      <Panah d={`M${kiri + (NL + (gabung ? 0.5 : 1)) * U} 142V114`} on={k === 1 || k === 2} /><Judul x={kiri + (NL + 1) * U} y={157} a="middle" on={k === 1 || k === 2}>{gabung ? t('satu karakter: newline', 'one character: newline') : t('dibaca sebagai pasangan', 'read as a pair')}</Judul>
      {k < 4 ? <Layar y={168} h={80} baris={[w1, w2]} n={k === 3 ? 2 : 0} />
        : [['\\n', t('pindah baris', 'new line')], ['\\t', t('tab, loncat ke kolom berikutnya', 'tab, jump to the next column')], ['\\"', t('kutip di dalam string', 'a quote inside a string')], ['\\\\', t('satu garis miring terbalik', 'one backslash')]].map(([a, b], i) => <g key={a}><Kotak x={60} y={126 + i * 32} isi={a!} w={40} rupa="kuning" d={i * 0.15} /><T x={114} y={143 + i * 32} s={13} sans d={i * 0.15}>{b}</T></g>)}
      <Simpul on={k === 4} teks={t('\\ + huruf = satu karakter khusus', '\\ + letter = one special character')} />
    </>; } },
    { nama: t('Yang dilewati Python', 'What Python skips'), langkah: [
      t('Tanda `#` memulai **comment**: catatan untuk manusia yang membaca kode.', 'The `#` sign starts a **comment**: a note for people reading the code.'),
      t('Baris 1 seluruhnya comment, jadi Python melewatinya.', 'Line 1 is all comment, so Python skips it.'),
      t('Baris 2 kode biasa, jadi dijalankan.', 'Line 2 is ordinary code, so it runs.'),
      t('Baris 3 dimatikan sementara dengan `#`. Ini disebut **comment out**.', 'Line 3 is switched off for now with `#`. This is called **commenting out**.'),
      t('Baris 4 dijalankan sampai sebelum `#`. Sisanya diabaikan.', 'Line 4 runs up to the `#`. The rest is ignored.'),
    ], lukis: (k) => { const st = [0, 1, 0, 1]; return <>
      <Kode w={278} baris={kode3} aktif={k || undefined} />
      {st.map((j, i) => <Kotak key={i} x={298} y={18 + i * TB} h={18} w={90} s={11.5} isi={j ? t('dijalankan', 'runs') : t('dilewati', 'skipped')} rupa={j ? 'toska' : 'redup'} on={k > i} d={0.3} />)}
      {k === 4 && <Kirim dari={[150, 91]} ke={[36, 175]} />}
      <Layar y={138} h={62} baris={['40']} n={k === 4 ? 1 : 0} />
      <T x={200} y={232} a="middle" s={13} sans c={W.redup} on={k === 4} d={0.4}>{t('Tulis alasannya, bukan mengulang isi kodenya.', 'Write the reason, not a repeat of the code.')}</T>
      <Simpul on={k === 4} teks={t('setelah #, Python berhenti membaca baris itu', 'after #, Python stops reading that line')} />
    </>; } },
  ];
};

/* ---------- Materi 3: variable & f-string ---------- */
const M3: IsiSkema = (t) => {
  const N = t('nama', 'name'), U = t('umur', 'age'), tengah = t(' berumur ', ' is '), sebut = `f"{${N}}${tengah}{${U} + 1}"`;
  const s1 = `{${N}}`, s2 = `{${U} + 1}`, a1 = lebar(s1) + 16, a2 = lebar(tengah) + 8, a3 = lebar(s2) + 16, xa = (400 - a1 - a2 - a3) / 2;
  return [
    { nama: t('Variable adalah nama yang menunjuk nilai', 'A variable is a name that points to a value'), langkah: [
      t('Tanda `=` dibaca dari **kanan ke kiri**: siapkan nilainya dulu, baru beri nama.', 'Read the `=` sign from **right to left**: prepare the value first, then give it a name.'),
      t('Sisi kanan dijalankan lebih dulu: Python membuat nilai `"Ani"` di memory.', 'The right side runs first: Python creates the value `"Ani"` in memory.'),
      t(`Lalu nama \`${N}\` dibuat dan **menunjuk** ke nilai itu.`, `Then the name \`${N}\` is created and **points** to that value.`),
      t('Hal yang sama terjadi di baris 2. Type melekat pada **nilainya**, bukan pada namanya.', 'The same happens on line 2. The type belongs to the **value**, not to the name.'),
      t('Saat dipakai, Python mengikuti panahnya dan mengambil nilainya.', 'When a name is used, Python follows the arrow and fetches the value.'),
    ], lukis: (k) => <>
      <Kode baris={[`${N} = "Ani"`, `${U} = 20`, `print(${N}, ${U})`]} aktif={[undefined, 1, 1, 2, 3][k]} />
      <Judul x={40} y={106}>{t('nama', 'names')}</Judul><Judul x={210} y={106}>{t('nilai di memory', 'values in memory')}</Judul>
      <Kotak x={40} y={114} isi={N} rupa={k === 4 ? 'biru' : 'muda'} on={k >= 2} /><Panah d={`M${62 + lebar(N)} 127H203`} on={k >= 2} c={k === 4 ? W.biru : W.tinta} t={0.3} />
      <Kotak x={210} y={114} isi={'"Ani"'} rupa="kuning" on={k >= 1} /><T x={280} y={131} s={12} c={W.redup} on={k >= 1} d={0.3}>str</T>
      <Kotak x={40} y={150} isi={U} rupa={k === 4 ? 'biru' : 'muda'} on={k >= 3} d={0.7} /><Panah d={`M${62 + lebar(U)} 163H203`} on={k >= 3} c={k === 4 ? W.biru : W.tinta} t={1} />
      <Kotak x={210} y={150} isi="20" rupa="kuning" on={k >= 3} /><T x={280} y={167} s={12} c={W.redup} on={k >= 3} d={0.3}>int</T>
      <Layar y={192} h={58} baris={['Ani 20']} n={k === 4 ? 1 : 0} />
      <Simpul on={k === 4} teks={t('nama → nilai. Nilai yang punya type', 'name → value. The value has the type')} />
    </> },
    { nama: t('f-string mengisi tempat kosong', 'An f-string fills in the blanks'), langkah: [
      t('Huruf `f` di depan kutip membuat string ini punya **tempat kosong** di dalam `{ }`.', 'The `f` before the quotes gives this string **blanks** inside `{ }`.'),
      t('Python membelahnya menjadi teks biasa dan bagian yang harus dihitung.', 'Python splits it into plain text and parts that need to be worked out.'),
      t(`\`{${N}}\` diganti nilai yang ditunjuk \`${N}\`.`, `\`{${N}}\` is replaced by the value \`${N}\` points to.`),
      t(`Isinya boleh berupa hitungan: \`${U} + 1\` menjadi 21.`, `A blank can hold a calculation: \`${U} + 1\` becomes 21.`),
      t('Semua potongan disambung menjadi satu string.', 'All the pieces are joined into one string.'),
      t('Tanpa huruf `f`, kurung kurawal dan isinya tercetak **apa adanya**.', 'Without the `f`, the braces and their contents are printed **as they are**.'),
    ], lukis: (k) => <>
      <Kode baris={[`${N} = "Ani"`, `${U} = 20`, `print(${k === 5 ? sebut.slice(1) : sebut})`]} aktif={k ? 3 : undefined} galat={k === 5 ? 3 : undefined} />
      <Kotak x={xa} y={118} w={a1} isi={k >= 2 && k < 5 ? 'Ani' : s1} rupa={k === 5 ? 'redup' : k >= 2 ? 'kuning' : 'muda'} on={k > 0} h={30} />
      <Kotak x={xa + a1 + 2} y={118} w={a2 - 4} isi={tengah} rupa={k === 5 ? 'redup' : 'putih'} on={k > 0} h={30} d={0.15} />
      <Kotak x={xa + a1 + a2} y={118} w={a3} isi={k >= 3 && k < 5 ? '21' : s2} rupa={k === 5 ? 'redup' : k >= 3 ? 'kuning' : 'muda'} on={k > 0} h={30} d={0.3} />
      <Judul x={xa + a1 / 2} y={108} a="middle" on={k > 0 && k < 5}>{t('dihitung', 'evaluated')}</Judul><Judul x={xa + a1 + a2 / 2} y={168} a="middle" on={k > 0 && k < 5}>{t('teks biasa', 'plain text')}</Judul><Judul x={xa + a1 + a2 + a3 / 2} y={108} a="middle" on={k > 0 && k < 5}>{t('dihitung', 'evaluated')}</Judul>
      <Layar y={182} h={60} baris={[k === 5 ? `${s1}${tengah}${s2}` : `Ani${tengah}21`]} n={k >= 4 ? 1 : 0} c={k === 5 ? W.merah : W.tinta} />
      <Simpul on={k >= 4} teks={k === 5 ? t('lupa f = { } tidak dihitung', 'no f = { } is not evaluated') : t('f"teks {nilai}" → satu string', 'f"text {value}" → one string')} />
    </> },
    { nama: t('Nama yang boleh dan yang rapi', 'Names that work and names that read well'), langkah: [
      t('Nama boleh memakai huruf, angka, dan garis bawah.', 'A name may use letters, digits, and underscores.'),
      t('Tetapi tidak boleh **diawali angka**.', 'But it cannot **start with a digit**.'),
      t('Spasi juga tidak boleh, karena Python mengira itu dua nama.', 'Spaces are not allowed either, because Python sees two names.'),
      t('`class` sudah dipakai Python sendiri. Kata seperti ini disebut **keyword**.', '`class` is already used by Python itself. Words like this are called **keywords**.'),
      t('Yang ini berjalan, tetapi tidak mengikuti **PEP 8**. Penulisan yang dianjurkan: `snake_case`.', 'This one runs, but does not follow **PEP 8**. The recommended style is `snake_case`.'),
    ], lukis: (k) => { const R: [string, string, Rupa][] = t([['umur_2 = 20', 'boleh', 'toska'], ['2umur = 20', 'SyntaxError', 'merah'], ['nama kota = "Medan"', 'SyntaxError', 'merah'], ['class = "XI"', 'SyntaxError', 'merah'], ['JumlahUsaha = 5', 'jalan, kurang rapi', 'kuning']], [['age_2 = 20', 'allowed', 'toska'], ['2age = 20', 'SyntaxError', 'merah'], ['city name = "Medan"', 'SyntaxError', 'merah'], ['class = "XI"', 'SyntaxError', 'merah'], ['TotalShops = 5', 'runs, not tidy', 'kuning']]); return <>
      {R.map(([a, b, r], i) => <g key={a}><Kotak x={16} y={16 + i * 40} w={174} h={28} isi={a} on={k >= i} rupa="putih" /><Panah d={`M196 ${30 + i * 40}H222`} on={k >= i} t={0.25} /><Kotak x={230} y={16 + i * 40} w={156} h={28} isi={b} rupa={r} on={k >= i} d={0.5} /></g>)}
      <Panah d="M103 206V226" on={k === 4} t={0.8} /><Kotak x={16} y={229} w={174} h={28} isi={t('jumlah_usaha = 5', 'total_shops = 5')} rupa="toska" on={k === 4} d={1.2} />
      <Simpul on={k === 4} teks={t('huruf kecil, dipisah_garis_bawah', 'lowercase, separated_by_underscores')} />
    </>; } },
  ];
};

/* ---------- Materi 4: angka & operator ---------- */
const M4: IsiSkema = (t) => [
  { nama: t('Tiga cara membagi', 'Three ways to divide'), langkah: [
    t('Ada 17 telur, dan satu kotak memuat 5. Python punya tiga operator untuk pembagian ini.', 'There are 17 eggs, and one box holds 5. Python has three operators for this division.'),
    t('`/` memberi hasil lengkap, **3.4**. Hasilnya selalu float, walaupun habis dibagi.', '`/` gives the full result, **3.4**. It is always a float, even when it divides evenly.'),
    t('`//` hanya menghitung kotak yang **penuh**: ada 3.', '`//` counts only the **full** boxes: there are 3.'),
    t('`%` mengambil **sisanya**: 2 telur yang tidak mengisi satu kotak penuh.', '`%` takes the **remainder**: 2 eggs that do not fill a box.'),
    t('Pasangan `//` dan `%` berguna untuk memecah satuan, misalnya 135 menit menjadi jam dan menit.', 'The pair `//` and `%` is handy for splitting units, such as 135 minutes into hours and minutes.'),
  ], lukis: (k) => <>
    {Array.from({ length: 17 }, (_, i) => { const b = Math.floor(i / 5), kel = k >= 2, x = kel ? 34 + b * 92 + (i % 5 < 3 ? (i % 5) * 22 : (i % 5 - 3) * 22 + 11) : 32 + (i % 9) * 42, y = kel ? 40 + (i % 5 < 3 ? 0 : 22) : 34 + Math.floor(i / 9) * 32; return <ellipse key={i} rx={8} ry={9.5} style={{ transform: `translate(${x}px, ${y}px)`, transition: `transform .7s ${i * 0.02}s cubic-bezier(.3,.75,.2,1), fill .4s`, fill: k >= 3 && b === 3 ? W.kuning : k >= 2 && b < 3 ? W.biru : W.biruMuda, stroke: W.tinta, strokeWidth: 1.5 }} />; })}
    {[0, 1, 2].map((b) => <rect key={b} x={18 + b * 92} y={22} width={76} height={58} rx={7} fill="none" stroke={W.tinta} strokeWidth={1.8} style={{ opacity: k >= 2 ? 1 : 0, transition: 'opacity .4s .5s' }} />)}
    <rect x={294} y={22} width={76} height={58} rx={7} fill="none" stroke={W.redup} strokeWidth={1.5} strokeDasharray="4 4" style={{ opacity: k >= 2 ? 1 : 0, transition: 'opacity .4s .5s' }} />
    <Judul x={148} y={98} a="middle" on={k >= 2}>{t('3 kotak penuh', '3 full boxes')}</Judul><Judul x={332} y={98} a="middle" on={k >= 3}>{t('sisa 2', '2 left over')}</Judul>
    {[['17 / 5', '3.4', 'float'], ['17 // 5', '3', 'int'], ['17 % 5', '2', 'int']].map(([a, h, y], i) => <g key={a}><Kotak x={84} y={112 + i * 34} w={86} isi={a!} on={k > i} rupa={k === i + 1 ? 'biru' : 'muda'} /><Panah d={`M176 ${125 + i * 34}H204`} on={k > i} t={0.25} /><Kotak x={212} y={112 + i * 34} w={50} isi={h!} on={k > i} d={0.5} rupa="kuning" /><T x={274} y={129 + i * 34} s={12} c={W.redup} on={k > i} d={0.6}>{y}</T></g>)}
    <T x={200} y={238} a="middle" on={k === 4} s={13}>{'135 // 60 = 2     135 % 60 = 15'}</T>
    <Simpul on={k === 4} teks={t('135 menit = 2 jam 15 menit', '135 minutes = 2 hours 15 minutes')} />
  </> },
  { nama: t('Siapa dihitung lebih dulu', 'What gets calculated first'), langkah: [
    t('Python tidak menghitung dari kiri ke kanan begitu saja. Ada **urutan prioritas**.', 'Python does not simply work from left to right. There is an **order of priority**.'),
    t('Pangkat `**` paling kuat: `4 ** 2` menjadi 16.', 'Power `**` is the strongest: `4 ** 2` becomes 16.'),
    t('Berikutnya kali dan bagi: `3 * 16` menjadi 48.', 'Next come multiplication and division: `3 * 16` becomes 48.'),
    t('Terakhir tambah dan kurang: hasilnya **50**.', 'Addition and subtraction come last: the result is **50**.'),
    t('Tanda kurung mengalahkan semuanya. Ekspresi yang mirip kini bernilai **80**.', 'Parentheses beat everything. A similar expression now gives **80**.'),
  ], lukis: (k) => { const M: { s: string[]; h: [number, number] }[] = [{ s: ['2', '+', '3', '*', '4', '**', '2'], h: [4, 6] }, { s: ['2', '+', '3', '*', '16'], h: [2, 4] }, { s: ['2', '+', '48'], h: [0, 2] }, { s: ['50'], h: [0, 0] }]; const PR = ['( )', '**', '*  /  //  %', '+  -']; const kini = [-1, 1, 2, 3, 0][k];
    return <>
      {M.map((b, r) => { let x = 16; return <g key={r}>{b.s.map((s, i) => { const w = lebar(s) + 14, xx = x; x += w + 3; const kena = i >= b.h[0] && i <= b.h[1] && k > r; return <Kotak key={i} x={xx} y={18 + r * 44} w={w} isi={s} on={k >= r} d={r ? 0.45 : 0} rupa={r === 3 ? 'toska' : kena ? 'kuning' : 'putih'} />; })}{r > 0 && <Panah d={`M28 ${r * 44 + 3}V${r * 44 + 15}`} on={k >= r} t={0.2} />}</g>; })}
      <Judul x={262} y={24}>{t('prioritas', 'priority')}</Judul>
      {PR.map((p, i) => <g key={p}><T x={262} y={51 + i * 34} s={12} c={W.redup}>{i + 1}</T><Kotak x={278} y={34 + i * 34} w={110} isi={p} s={12.5} rupa={kini === i ? 'biru' : 'redup'} /></g>)}
      <Kotak x={16} y={206} isi="(2 + 3)" rupa="kuning" on={k === 4} /><Kotak x={91} y={206} isi="* 4 ** 2" on={k === 4} d={0.2} /><Panah d="M176 219H214" on={k === 4} t={0.5} /><Kotak x={222} y={206} isi="5 * 16" on={k === 4} d={0.8} /><Panah d="M290 219H318" on={k === 4} t={1.1} /><Kotak x={326} y={206} isi="80" rupa="toska" on={k === 4} d={1.4} />
      <Simpul on={k === 4} teks={t('ragu? pakai tanda kurung', 'not sure? use parentheses')} />
    </>; } },
  { nama: t('Mengatur angka desimal', 'Controlling decimals'), langkah: [
    t('Hasil `10 / 3` tidak pernah habis, jadi komputer menyimpannya sampai batas tertentu.', '`10 / 3` never ends, so the computer stores it up to a certain limit.'),
    t('`:.2f` di f-string hanya mengatur **tampilan** menjadi dua desimal. Nilai aslinya tetap.', '`:.2f` in an f-string only sets the **display** to two decimals. The original value stays the same.'),
    t('`round(hasil, 1)` menghasilkan **angka baru** yang sudah dibulatkan.', '`round(result, 1)` produces a **new number** that has been rounded.'),
    t('`:,` menambahkan pemisah ribuan supaya angka besar mudah dibaca.', '`:,` adds thousands separators so big numbers are easy to read.'),
    t('Float disimpan dalam biner, jadi `0.1 + 0.2` meleset sedikit. Karena itu jangan membandingkan float dengan `==`.', 'Floats are stored in binary, so `0.1 + 0.2` is slightly off. That is why you should not compare floats with `==`.'),
  ], lukis: (k) => { const H = t('hasil', 'result'); return <>
    <Tabel y={20} x={[12, 180, 260]} tinggi={46} kolom={[t('ditulis', 'you write'), t('hasil', 'you get')]} n={k + 1} isi={[
      { s: [`${H} = 10 / 3`, '3.3333333333333335'] }, { s: [`f"{${H}:.2f}"`, '3.33', t('teks', 'text')], rupa: 'toska' }, { s: [`round(${H}, 1)`, '3.3', t('angka', 'number')] }, { s: ['f"{1234567:,}"', '1,234,567'], rupa: 'toska' }, { s: ['0.1 + 0.2', '0.30000000000000004'], rupa: 'merah' }]} />
    <Simpul on={k === 4} teks={t('format = tampilan, round = angka baru', 'format = display, round = new number')} />
  </>; } },
];

/* ---------- Materi 5: mengubah variable ---------- */
const M5: IsiSkema = (t) => {
  const S = t('saldo', 'balance'), kopi = t('"kopi"', '"coffee"'), teh = t('"teh"', '"tea"');
  const OB = ['100000', '150000', '120000'];
  const J: [string, string, string][] = [['x = 10', t('nilai awal', 'starting value'), '10'], ['x += 5', 'x = 10 + 5', '15'], ['x *= 2', 'x = 15 * 2', '30'], ['x //= 4', 'x = 30 // 4', '7'], ['x %= 4', 'x = 7 % 4', '3']];
  return [
    { nama: t('Nama berpindah ke nilai baru', 'The name moves to a new value'), langkah: [
      t(`\`${S}\` mula-mula menunjuk 100000. Garis bawah di \`100_000\` hanya membantu mata.`, `\`${S}\` first points to 100000. The underscore in \`100_000\` only helps the eye.`),
      t(`Baris 2: sisi kanan dihitung dulu memakai nilai **lama**, dan hasilnya nilai baru.`, `Line 2: the right side is worked out first using the **old** value, and the result is a new value.`),
      t(`Barulah nama \`${S}\` **pindah** ke nilai baru. Nilai lama tidak ditunjuk siapa pun lagi.`, `Only then does \`${S}\` **move** to the new value. Nothing points to the old one any more.`),
      t(`\`-=\` adalah bentuk singkat dari \`${S} = ${S} - 30_000\`. Urutannya sama.`, `\`-=\` is short for \`${S} = ${S} - 30_000\`. The order is the same.`),
    ], lukis: (k) => { const ke = [0, 0, 1, 2][k]!, xn = 74 + ke * 116; return <>
      <Kode baris={[`${S} = 100_000`, `${S} = ${S} + 50_000`, `${S} -= 30_000`]} aktif={[1, 2, 2, 3][k]} />
      <Kotak x={xn - (lebar(S) + 16) / 2 + 10} y={104} isi={S} rupa="biru" /><g style={{ transform: `translateX(${xn + 10}px)`, transition: 'transform .7s cubic-bezier(.3,.75,.2,1)' }}><Panah d="M0 133V160" c={W.biru} /></g>
      {OB.map((o, i) => <g key={o}><Kotak x={46 + i * 116} y={166} w={76} isi={o} rupa={i === ke ? 'kuning' : i > ke ? 'putih' : 'redup'} on={i === 0 || (i === 1 && k >= 1) || (i === 2 && k >= 3)} d={i === 2 ? 0.1 : 0.3} />
        <T x={84 + i * 116} y={208} a="middle" s={12} c={W.redup} sans on={i < ke}>{t('ditinggalkan', 'left behind')}</T></g>)}
      <T x={200} y={234} a="middle" s={13} on={k > 0}>{k === 3 ? '150000 - 30000 → 120000' : '100000 + 50000 → 150000'}</T>
      <Simpul on={k === 3} teks={t('hitung sisi kanan, lalu pindahkan nama', 'work out the right side, then move the name')} />
    </>; } },
    { nama: t('Melacak nilai baris demi baris', 'Tracing the value line by line'), langkah: [
      t('Cara paling aman memahami kode: catat nilai variable setelah **setiap baris**.', 'The safest way to understand code: write down the value after **every line**.'),
      t('`x += 5` memakai nilai terakhir, 10, lalu menambah 5.', '`x += 5` takes the latest value, 10, and adds 5.'),
      t('`x *= 2` bekerja pada 15, bukan pada 10.', '`x *= 2` works on 15, not on 10.'),
      t('`x //= 4` membuang pecahannya: 30 dibagi 4 menjadi 7.', '`x //= 4` drops the fraction: 30 divided by 4 becomes 7.'),
      t('`x %= 4` menyimpan sisanya: 7 dibagi 4 bersisa 3.', '`x %= 4` keeps the remainder: 7 divided by 4 leaves 3.'),
    ], lukis: (k) => <>
      <Judul x={24} y={22}>{t('baris kode', 'line of code')}</Judul><Judul x={140} y={22}>{t('yang terjadi', 'what happens')}</Judul><Judul x={326} y={22}>{t('nilai x', 'value of x')}</Judul>
      <rect x={12} width={376} height={38} rx={6} style={{ fill: W.biruMuda, transform: `translateY(${32 + k * 44}px)`, transition: 'transform .6s cubic-bezier(.3,.75,.2,1)' }} />
      {J.map(([a, b, c], i) => <g key={a}><T x={24} y={56 + i * 44} b={600}>{a}</T><T x={140} y={56 + i * 44} on={k >= i} d={0.2} c={W.redup}>{b}</T><Panah d={`M268 ${51 + i * 44}H314`} on={k >= i} t={0.3} /><Kotak x={326} y={38 + i * 44} w={46} isi={c} on={k >= i} d={0.6} rupa={k === i ? 'kuning' : 'putih'} /></g>)}
      <Simpul on={k === 4} teks={t('x += n  artinya  x = x + n', 'x += n  means  x = x + n')} />
    </> },
    { nama: t('Menukar dua nilai', 'Swapping two values'), langkah: [
      t(`\`a\` menunjuk \`${kopi}\`, \`b\` menunjuk \`${teh}\`. Kita ingin menukarnya.`, `\`a\` points to \`${kopi}\`, \`b\` points to \`${teh}\`. We want to swap them.`),
      t('Cara yang tampak wajar: `a = b` lalu `b = a`. Setelah baris pertama, keduanya menunjuk nilai yang sama.', 'The obvious way: `a = b` then `b = a`. After the first line, both point to the same value.'),
      t(`Baris kedua tidak menolong lagi. Nilai \`${kopi}\` sudah **hilang**.`, `The second line can no longer help. The value \`${kopi}\` is already **lost**.`),
      t('Cara Python: `a, b = b, a`. Sisi kanan mengambil **kedua nilai dulu**, sebelum ada nama yang berubah.', 'The Python way: `a, b = b, a`. The right side takes **both values first**, before any name changes.'),
      t('Lalu kedua nama dipindahkan sekaligus. Tidak ada yang hilang.', 'Then both names move at once. Nothing is lost.'),
    ], lukis: (k) => { const salah = k === 1 || k === 2, tukar = k === 4; return <>
      <Kode baris={salah ? ['a = b', 'b = a'] : k ? ['a, b = b, a', 'print(a, b)'] : [`a = ${kopi}`, `b = ${teh}`]} aktif={[undefined, 1, 2, 1, 2][k]} galat={salah ? k : undefined} />
      <Kotak x={60} y={88} isi="a" w={36} rupa="biru" /><Kotak x={60} y={146} isi="b" w={36} rupa="biru" />
      <Panah d="M102 101H236" on={!salah && !tukar} /><Panah d="M102 159H236" on={!tukar} />
      <Panah d="M102 101C160 101 180 152 236 156" on={salah} c={W.merah} t={0.2} />
      <Panah d="M102 101C160 101 180 156 236 158" on={tukar} c={W.toska} t={0.2} /><Panah d="M102 159C160 159 180 104 236 102" on={tukar} c={W.toska} t={0.2} />
      <Kotak x={244} y={88} w={84} isi={kopi} rupa={salah ? 'redup' : 'kuning'} coret={k === 2} /><Kotak x={244} y={146} w={84} isi={teh} rupa="kuning" />
      <T x={200} y={204} a="middle" on={k === 3} s={13}>{t(`disiapkan dulu: (${teh}, ${kopi})`, `prepared first: (${teh}, ${kopi})`)}</T>
      {k !== 3 && <T x={200} y={204} a="middle" on={k === 2 || k === 4} d={0.6} s={13} c={k === 2 ? W.merah : W.toska}>{k === 2 ? `a → ${teh}   b → ${teh}` : `a → ${teh}   b → ${kopi}`}</T>}
      <Simpul on={k === 4} teks={t('a, b = b, a menukar tanpa kehilangan nilai', 'a, b = b, a swaps without losing a value')} />
    </>; } },
  ];
};

/* ---------- Materi 6: type, conversion, constant ---------- */
const ppn = (t: Pilih): Gambar => {
  const P = t('PPN', 'TAX'), hasil = (n: string) => (n === '0.11' ? ['11000.0', '27500.0'] : ['12000.0', '30000.0']);
  return { nama: t('Constant: satu angka, satu tempat', 'Constant: one number, one place'), langkah: [
    t('Tarif 0.11 dipakai di dua hitungan. Kalau angkanya ditulis langsung, tiap perubahan harus diulang di semua tempat.', 'The rate 0.11 is used in two calculations. If the number is written directly, every change must be repeated everywhere.'),
    t(`Beri nama di bagian atas file: \`${P}\`. HURUF_BESAR berarti **jangan diubah di tengah program**.`, `Give it a name at the top of the file: \`${P}\`. UPPERCASE means **do not change this mid-program**.`),
    t('Kedua hitungan kini mengambil angka dari satu tempat.', 'Both calculations now take the number from one place.'),
    t('Tarif berubah menjadi 0.12? Cukup ubah **satu baris**, dan semua hasil ikut berubah.', 'The rate changes to 0.12? Edit **one line** and every result follows.'),
    t('Python tidak mengunci nilainya. HURUF_BESAR adalah kesepakatan antar-programmer dari PEP 8.', 'Python does not lock the value. UPPERCASE is an agreement between programmers, from PEP 8.'),
  ], lukis: (k) => { const n = k >= 3 ? '0.12' : '0.11', pakai = k > 0 ? P : '0.11', h = hasil(n); return <>
    <Kode baris={[k > 0 ? `${P} = ${n}` : t('# tarif ditulis langsung', '# rate written directly'), `print(100_000 * ${pakai})`, `print(250_000 * ${pakai})`]} aktif={[undefined, 1, undefined, 1, undefined][k]} />
    <Kotak x={150} y={106} w={100} isi={`${P} = ${n}`} rupa={k === 3 ? 'kuning' : 'gelap'} on={k > 0} h={30} />
    <Panah d="M180 142 116 170" on={k >= 2} t={0.2} /><Panah d="M220 142 284 170" on={k >= 2} t={0.2} />
    {['100_000', '250_000'].map((a, i) => <g key={a}><Kotak x={36 + i * 188} y={176} w={140} isi={`${a} * ${k >= 2 ? n : pakai}`} rupa="muda" /><Panah d={`M${106 + i * 188} 206V220`} t={0.3} /><Kotak x={66 + i * 188} y={225} w={80} isi={h[i]!} rupa={k >= 3 ? 'kuning' : 'putih'} /></g>)}
    <Simpul on={k === 4} teks={t('HURUF_BESAR = janji untuk tidak diubah', 'UPPERCASE = a promise not to change it')} />
  </>; } };
};
const M6: IsiSkema = (t) => [
  { nama: t('Setiap nilai punya type', 'Every value has a type'), langkah: [
    t('`type()` menyebutkan jenis sebuah nilai. Yang diapit kutip selalu **str**, walaupun isinya angka.', '`type()` tells you what kind of value something is. Anything in quotes is a **str**, even if it holds digits.'),
    t('Tanpa kutip dan tanpa titik: **int**, bilangan bulat.', 'No quotes and no decimal point: **int**, a whole number.'),
    t('Ada titik desimal: **float**, walaupun nilainya sama dengan 10.', 'With a decimal point: **float**, even though it equals 10.'),
    t('`True` dan `False` adalah **bool**. Huruf awalnya besar.', '`True` and `False` are **bool**. They start with a capital letter.'),
    t('`None` berarti belum ada nilai. Type-nya `NoneType`.', '`None` means there is no value yet. Its type is `NoneType`.'),
  ], lukis: (k) => <>
    <Tabel y={22} x={[20, 164, 262]} tinggi={44} kolom={[t('nilai', 'value'), 'type', t('artinya', 'meaning')]} n={k + 1} isi={[
      { s: ['"10"', 'str', t('teks', 'text')], rupa: 'toska' }, { s: ['10', 'int', t('bilangan bulat', 'whole number')] }, { s: ['10.0', 'float', t('desimal', 'decimal')] }, { s: ['True', 'bool', t('benar/salah', 'true/false')], rupa: 'biru' }, { s: ['None', 'NoneType', t('tidak ada nilai', 'no value')], rupa: 'redup' }]} />
    <Simpul on={k === 4} teks={'"10"  ≠  10  '} />
  </> },
  { nama: t('Kenapa "10" + 5 gagal', 'Why "10" + 5 fails'), langkah: [
    t('Kelihatannya seperti 10 tambah 5. Tetapi yang kiri adalah **teks**.', 'It looks like 10 plus 5. But the one on the left is **text**.'),
    t('`+` untuk teks berarti menyambung, untuk angka berarti menjumlah. Python tidak menebak, lalu berhenti dengan **TypeError**.', '`+` joins text, but adds numbers. Python does not guess, so it stops with a **TypeError**.'),
    t('Ubah dulu type-nya. `int("10")` membaca teks itu dan membuat **angka baru**, 10.', 'Convert the type first. `int("10")` reads the text and creates a **new number**, 10.'),
    t('Sekarang kedua sisi angka, jadi bisa dijumlahkan: **15**.', 'Now both sides are numbers, so they can be added: **15**.'),
  ], lukis: (k) => <>
    <Kode baris={k < 2 ? ['print("10" + 5)'] : ['print(int("10") + 5)']} aktif={k ? 1 : undefined} galat={k === 1 ? 1 : undefined} />
    <Kotak x={88} y={76} w={64} h={34} isi={'"10"'} rupa={k === 1 ? 'merah' : k >= 2 ? 'redup' : 'toska'} /><T x={120} y={68} a="middle" s={12} c={W.redup}>str</T>
    <Panah d="M120 114V138" on={k >= 2} /><T x={110} y={131} a="end" s={12} b={700} c={W.biru} on={k >= 2}>int()</T>
    <Kotak x={88} y={142} w={64} h={34} isi="10" rupa="kuning" on={k >= 2} d={0.5} /><T x={78} y={164} a="end" s={12} c={W.redup} on={k >= 2} d={0.5}>int</T>
    <g style={{ transform: `translateY(${k >= 2 ? 66 : 0}px)`, transition: 'transform .7s' }}><T x={176} y={99} a="middle" s={18} b={700}>+</T><Kotak x={200} y={76} w={48} h={34} isi="5" rupa="kuning" /><T x={260} y={98} s={12} c={W.redup}>int</T></g>
    <Panah d="M292 159H312" on={k === 3} /><Kotak x={318} y={142} w={48} h={34} isi="15" rupa="toska" on={k === 3} d={0.4} />
    <Layar y={190} h={58} baris={[k === 1 ? t('TypeError: str dan int tidak bisa ditambah', 'TypeError: cannot add str and int') : '15']} n={k === 1 || k === 3 ? 1 : 0} label={k === 1 ? t('Error (diringkas)', 'Error (shortened)') : 'Output'} c={k === 1 ? W.merah : W.tinta} />
    <Simpul on={k === 3} teks={t('samakan type dulu, baru hitung', 'match the types first, then calculate')} />
  </> },
  { nama: t('Hasil setiap conversion', 'What each conversion gives'), langkah: [
    t('`int()` pada teks berisi angka menghasilkan bilangan bulat.', '`int()` on text holding digits gives a whole number.'),
    t('`int(3.99)` menghasilkan 3. Pecahannya **dibuang**, bukan dibulatkan.', '`int(3.99)` gives 3. The fraction is **dropped**, not rounded.'),
    t('`float()` dipakai bila teksnya mengandung desimal.', 'Use `float()` when the text contains decimals.'),
    t('`str()` membuat teks, misalnya untuk disambung dengan teks lain.', '`str()` makes text, for example to join it with other text.'),
    t('Kalau isinya memang bukan angka, conversion gagal dengan **ValueError**.', 'If the content is not a number at all, the conversion fails with a **ValueError**.'),
  ], lukis: (k) => <>
    <Tabel y={22} x={[16, 168, 262]} tinggi={44} kolom={[t('ditulis', 'you write'), t('hasil', 'you get')]} n={k + 1} isi={[
      { s: ['int("125")', '125', 'int'] }, { s: ['int(3.99)', '3', t('int, .99 dibuang', 'int, .99 dropped')] }, { s: ['float("2.5")', '2.5', 'float'] }, { s: ['str(90)', '"90"', 'str'], rupa: 'toska' }, { s: ['int("abc")', 'ValueError'], rupa: 'merah' }]} />
    <Simpul on={k === 4} teks={t('conversion membuat nilai baru', 'a conversion creates a new value')} />
  </> },
  ppn(t),
];

const ISI: Record<string, IsiSkema> = { m1: M1, m2: M2, m3: M3, m4: M4, m5: M5, m6: M6 };
export default function SkemaLangkah({ skenario = 'm1' }: { skenario?: string }) {
  return <Skema key={skenario} isi={ISI[skenario] ?? M1} />;
}
