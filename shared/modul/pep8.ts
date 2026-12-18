/**
 * Rujukan aturan gaya Python yang dipakai di Modul Belajar.
 * Nomor bagian PEP 8 mengikuti urutan daftar isi https://peps.python.org/pep-0008/ (dokumen domain publik),
 * kutipan diambil apa adanya dari teks aslinya. Aturan yang bukan PEP 8 diberi sumbernya sendiri.
 */
export type Aturan = {
  sumber: 'PEP 8' | 'pyflakes' | 'flake8-bugbear' | 'flake8-builtins' | 'Bandit' | 'pep8-naming' | 'Konvensi' | 'Rust Style Guide' | 'Clippy' | 'rustc' | 'rustfmt';
  nomor?: string;
  bagian: string;
  kutipan?: string;
  arti: string;
  kode?: string[];
  url: string;
};

const PEP = 'https://peps.python.org/pep-0008/#';

export const ATURAN: Record<string, Aturan> = {
  indentasi: { sumber: 'PEP 8', nomor: '3.1', bagian: 'Code Lay-out › Indentation', kutipan: 'Use 4 spaces per indentation level.', arti: 'Gunakan 4 spasi untuk setiap tingkat indentasi.', kode: ['E111'], url: PEP + 'indentation' },
  lanjutan: { sumber: 'PEP 8', nomor: '3.1', bagian: 'Code Lay-out › Indentation', kutipan: 'Continuation lines should align wrapped elements either vertically using Python’s implicit line joining inside parentheses, brackets and braces, or using a hanging indent.', arti: 'Baris lanjutan disejajarkan secara vertikal di dalam kurung, atau memakai indentasi gantung.', kode: ['E128'], url: PEP + 'indentation' },
  tab: { sumber: 'PEP 8', nomor: '3.2', bagian: 'Code Lay-out › Tabs or Spaces?', kutipan: 'Spaces are the preferred indentation method.', arti: 'Spasi adalah cara indentasi yang dianjurkan (bukan tab).', kode: ['W191'], url: PEP + 'tabs-or-spaces' },
  panjang: { sumber: 'PEP 8', nomor: '3.3', bagian: 'Code Lay-out › Maximum Line Length', kutipan: 'Limit all lines to a maximum of 79 characters.', arti: 'Batasi setiap baris maksimal 79 karakter. PEP 8 mengizinkan tim menyepakati sampai 99; Tempa memakai 88 seperti formatter Black.', kode: ['E501'], url: PEP + 'maximum-line-length' },
  operator: { sumber: 'PEP 8', nomor: '3.4', bagian: 'Code Lay-out › Should a Line Break Before or After a Binary Operator?', kutipan: 'For new code Knuth’s style is suggested.', arti: 'Untuk kode baru, patahkan baris SEBELUM operator (gaya Knuth), sehingga operator berada di awal baris lanjutan.', kode: ['W503', 'W504'], url: PEP + 'should-a-line-break-before-or-after-a-binary-operator' },
  baris_kosong: { sumber: 'PEP 8', nomor: '3.5', bagian: 'Code Lay-out › Blank Lines', kutipan: 'Surround top-level function and class definitions with two blank lines.', arti: 'Beri dua baris kosong di sekitar definisi fungsi dan kelas tingkat atas.', kode: ['E302', 'E305'], url: PEP + 'blank-lines' },
  impor_terpisah: { sumber: 'PEP 8', nomor: '3.7', bagian: 'Code Lay-out › Imports', kutipan: 'Imports should usually be on separate lines', arti: 'Setiap modul diimpor di barisnya sendiri.', kode: ['E401'], url: PEP + 'imports' },
  impor_urut: { sumber: 'PEP 8', nomor: '3.7', bagian: 'Code Lay-out › Imports', kutipan: 'Imports should be grouped in the following order: 1. Standard library imports. 2. Related third party imports. 3. Local application/library specific imports.', arti: 'Kelompokkan import: pustaka standar, pihak ketiga, lalu modul lokal, dipisah satu baris kosong.', kode: ['I001'], url: PEP + 'imports' },
  impor_bintang: { sumber: 'PEP 8', nomor: '3.7', bagian: 'Code Lay-out › Imports', kutipan: 'Wildcard imports (from <module> import *) should be avoided.', arti: 'Hindari `from modul import *` karena tidak jelas nama apa saja yang masuk.', kode: ['F403'], url: PEP + 'imports' },
  kutip: { sumber: 'PEP 8', nomor: '4', bagian: 'String Quotes', kutipan: 'In Python, single-quoted strings and double-quoted strings are the same.', arti: 'Kutip tunggal dan ganda setara; pilih satu dan konsisten (Black memakai kutip ganda).', url: PEP + 'string-quotes' },
  spasi_kurung: { sumber: 'PEP 8', nomor: '5.1', bagian: 'Whitespace in Expressions and Statements › Pet Peeves', kutipan: 'Avoid extraneous whitespace … immediately inside parentheses, brackets or braces.', arti: 'Jangan beri spasi tepat di dalam kurung: `f(a, b)`, bukan `f( a, b )`.', kode: ['E201', 'E202'], url: PEP + 'pet-peeves' },
  spasi_akhir: { sumber: 'PEP 8', nomor: '5.2', bagian: 'Whitespace in Expressions and Statements › Other Recommendations', kutipan: 'Avoid trailing whitespace anywhere.', arti: 'Jangan sisakan spasi di akhir baris.', kode: ['W291', 'W293'], url: PEP + 'other-recommendations' },
  komentar_sebaris: { sumber: 'PEP 8', nomor: '7.2', bagian: 'Comments › Inline Comments', kutipan: 'Use inline comments sparingly.', arti: 'Pakai komentar di ujung baris secukupnya saja; kode yang jelas lebih baik daripada komentar.', url: PEP + 'inline-comments' },
  docstring: { sumber: 'PEP 8', nomor: '7.3', bagian: 'Comments › Documentation Strings', kutipan: 'Write docstrings for all public modules, functions, classes, and methods.', arti: 'Tulis docstring untuk setiap modul, fungsi, kelas, dan metode publik.', kode: ['D103'], url: PEP + 'documentation-strings' },
  satu_baris: { sumber: 'PEP 8', nomor: '5.2', bagian: 'Whitespace in Expressions and Statements › Other Recommendations', kutipan: 'Compound statements (multiple statements on the same line) are generally discouraged', arti: 'Jangan menulis badan fungsi/if di baris yang sama: `def f(x): return x` dipecah menjadi dua baris.', kode: ['E701', 'E704'], url: PEP + 'other-recommendations' },
  nama_dihindari: { sumber: 'PEP 8', nomor: '8.3.1', bagian: 'Naming Conventions › Names to Avoid', kutipan: 'Never use the characters ‘l’ (lowercase letter el), ‘O’ (uppercase letter oh), or ‘I’ (uppercase letter eye) as single character variable names.', arti: 'Jangan pakai `l`, `O`, atau `I` sebagai nama variabel satu huruf karena mirip angka 1 dan 0.', kode: ['E741'], url: PEP + 'names-to-avoid' },
  nama_kelas: { sumber: 'PEP 8', nomor: '8.3.4', bagian: 'Naming Conventions › Class Names', kutipan: 'Class names should normally use the CapWords convention.', arti: 'Nama kelas memakai CapWords: `RegresiLinear`, bukan `regresi_linear`.', kode: ['N801'], url: PEP + 'class-names' },
  nama_fungsi: { sumber: 'PEP 8', nomor: '8.3.8', bagian: 'Naming Conventions › Function and Variable Names', kutipan: 'Function names should be lowercase, with words separated by underscores as necessary to improve readability.', arti: 'Nama fungsi dan variabel huruf kecil dengan garis bawah (snake_case).', kode: ['N802', 'N806'], url: PEP + 'function-and-variable-names' },
  nama_argumen: { sumber: 'pep8-naming', bagian: 'Nama argumen fungsi', arti: 'Turunan PEP 8 §8.3.8: argumen fungsi juga snake_case huruf kecil. Pengecualian yang lazim di data science: `X`, `X_train` untuk matriks fitur, mengikuti notasi matematika.', kode: ['N803'], url: 'https://docs.astral.sh/ruff/rules/invalid-argument-name/' },
  konstanta: { sumber: 'PEP 8', nomor: '8.3.11', bagian: 'Naming Conventions › Constants', kutipan: 'Constants are usually defined on a module level and written in all capital letters with underscores separating words.', arti: 'Konstanta ditulis di tingkat modul dengan HURUF_BESAR dan garis bawah.', url: PEP + 'constants' },
  pembanding_none: { sumber: 'PEP 8', nomor: '9', bagian: 'Programming Recommendations', kutipan: 'Comparisons to singletons like None should always be done with is or is not, never the equality operators.', arti: 'Bandingkan dengan `None` memakai `is` / `is not`, bukan `==` / `!=`.', kode: ['E711'], url: PEP + 'programming-recommendations' },
  pembanding_bool: { sumber: 'PEP 8', nomor: '9', bagian: 'Programming Recommendations', kutipan: 'Don’t compare boolean values to True or False using ==.', arti: 'Tulis `if aktif:`, bukan `if aktif == True:`.', kode: ['E712'], url: PEP + 'programming-recommendations' },
  isinstance: { sumber: 'PEP 8', nomor: '9', bagian: 'Programming Recommendations', kutipan: 'Object type comparisons should always use isinstance() instead of comparing types directly.', arti: 'Cek tipe dengan `isinstance(x, int)`, bukan `type(x) == int`.', kode: ['E721'], url: PEP + 'programming-recommendations' },
  bare_except: { sumber: 'PEP 8', nomor: '9', bagian: 'Programming Recommendations', kutipan: 'When catching exceptions, mention specific exceptions whenever possible instead of using a bare except: clause.', arti: 'Sebutkan jenis exception yang ditangkap; jangan `except:` kosong.', kode: ['E722'], url: PEP + 'programming-recommendations' },
  return_konsisten: { sumber: 'PEP 8', nomor: '9', bagian: 'Programming Recommendations', kutipan: 'Either all return statements in a function should return an expression, or none of them should.', arti: 'Bila satu `return` mengembalikan nilai, semua jalur harus mengembalikan nilai (tulis `return None` secara eksplisit).', url: PEP + 'programming-recommendations' },
  startswith: { sumber: 'PEP 8', nomor: '9', bagian: 'Programming Recommendations', kutipan: 'Use \'\'.startswith() and \'\'.endswith() instead of string slicing to check for prefixes or suffixes.', arti: 'Cek awalan/akhiran dengan `startswith` / `endswith`, bukan potongan string seperti `s[:3] == "KEC"`.', url: PEP + 'programming-recommendations' },
  urutan_kosong: { sumber: 'PEP 8', nomor: '9', bagian: 'Programming Recommendations', kutipan: 'For sequences, (strings, lists, tuples), use the fact that empty sequences are false.', arti: 'Tulis `if not data:`, bukan `if len(data) == 0:`.', url: PEP + 'programming-recommendations' },
  lambda: { sumber: 'PEP 8', nomor: '9', bagian: 'Programming Recommendations', kutipan: 'Always use a def statement instead of an assignment statement that binds a lambda expression directly to an identifier.', arti: 'Jangan `kuadrat = lambda x: x ** 2`; tulis `def kuadrat(x):`.', kode: ['E731'], url: PEP + 'programming-recommendations' },
  impor_tak_terpakai: { sumber: 'pyflakes', bagian: 'Import tidak dipakai', arti: 'Bukan bagian teks PEP 8, tetapi diperiksa linter (pyflakes/ruff): import yang tidak dipakai membuat kode lambat dimuat dan membingungkan pembaca.', kode: ['F401'], url: 'https://docs.astral.sh/ruff/rules/unused-import/' },
  default_mutable: { sumber: 'flake8-bugbear', bagian: 'Argumen default yang bisa berubah', arti: 'Bukan bagian teks PEP 8. Aturan flake8-bugbear: default `[]` / `{}` dibuat sekali saat fungsi didefinisikan lalu dipakai bersama oleh semua pemanggilan. Pakai `None` lalu buat objek baru di dalam fungsi.', kode: ['B006'], url: 'https://docs.astral.sh/ruff/rules/mutable-argument-default/' },
  nama_bawaan: { sumber: 'flake8-builtins', bagian: 'Menimpa nama bawaan', arti: 'Bukan bagian teks PEP 8. Variabel bernama `max`, `sum`, `list`, `id` menimpa fungsi bawaan Python sehingga pemanggilan berikutnya bisa error.', kode: ['A001'], url: 'https://docs.astral.sh/ruff/rules/builtin-variable-shadowing/' },
  assert_validasi: { sumber: 'Bandit', bagian: 'assert untuk validasi', arti: 'Bukan bagian teks PEP 8. `assert` dihapus saat Python dijalankan dengan `-O`, jadi jangan dipakai untuk memvalidasi masukan di kode produksi; lempar exception yang jelas.', kode: ['S101'], url: 'https://docs.astral.sh/ruff/rules/assert/' },
  alias_impor: { sumber: 'Konvensi', bagian: 'Alias import ilmiah', arti: 'Bukan aturan PEP 8, tetapi konvensi seluruh ekosistem data: `import numpy as np`, `import pandas as pd`, `import matplotlib.pyplot as plt`.', kode: ['ICN001'], url: 'https://docs.astral.sh/ruff/rules/unconventional-import-alias/' },
  atribut_fit: { sumber: 'Konvensi', bagian: 'Atribut hasil fit (scikit-learn)', arti: 'Bukan aturan PEP 8. Konvensi scikit-learn: atribut yang baru ada setelah `fit` diberi akhiran garis bawah (`coef_`, `w_`).', url: 'https://scikit-learn.org/stable/developers/develop.html#estimated-attributes' },
  hasil_dibuang: { sumber: 'Konvensi', bagian: 'Hasil operasi tidak disimpan', arti: 'Bukan aturan PEP 8. Kebanyakan metode pandas mengembalikan objek baru; memanggilnya tanpa menyimpan hasil tidak mengubah apa pun.', url: 'https://pandas.pydata.org/docs/user_guide/copy_on_write.html' },
};

const SG = 'https://doc.rust-lang.org/style-guide/';
const CL = 'https://rust-lang.github.io/rust-clippy/master/index.html#';
const clippy = (nama: string, bagian: string, arti: string): Aturan => ({ sumber: 'Clippy', bagian, arti, kode: ['clippy::' + nama], url: CL + nama });

/** Gaya penulisan Rust: Rust Style Guide (resmi), lint rustc, dan Clippy. */
export const ATURAN_RUST: Record<string, Aturan> = {
  rs_rustfmt: { sumber: 'rustfmt', bagian: 'Format otomatis', arti: 'rustfmt adalah alat resmi yang menerapkan Rust Style Guide secara otomatis. Jalankan `cargo fmt` (atau tombol "Rapikan dengan rustfmt" di Tempa) sebelum commit; di proyek Rust hampir semua tim mewajibkannya.', kode: ['rustfmt'], url: 'https://github.com/rust-lang/rustfmt' },
  rs_indentasi: { sumber: 'Rust Style Guide', bagian: 'Indentation and line width', kutipan: 'Each level of indentation must be 4 spaces (that is, all indentation outside of string literals and comments must be a multiple of 4).', arti: 'Setiap tingkat indentasi 4 spasi, bukan tab.', url: SG + '#indentation-and-line-width' },
  rs_lebar: { sumber: 'Rust Style Guide', bagian: 'Indentation and line width', kutipan: 'The maximum width for a line is 100 characters.', arti: 'Satu baris maksimal 100 karakter; rustfmt memecah baris yang lebih panjang.', url: SG + '#indentation-and-line-width' },
  rs_koma: { sumber: 'Rust Style Guide', bagian: 'Trailing commas', kutipan: 'In comma-separated lists of any kind, use a trailing comma when followed by a newline', arti: 'Bila daftar dipecah ke beberapa baris, beri koma juga setelah elemen terakhir.', url: SG + '#trailing-commas' },
  rs_baris_kosong: { sumber: 'Rust Style Guide', bagian: 'Blank lines', kutipan: 'Separate items and statements by either zero or one blank lines (i.e., one or two newlines).', arti: 'Antar-item (fungsi, struct) cukup satu baris kosong, tidak lebih. Berbeda dengan Python yang memakai dua.', url: SG + '#blank-lines' },
  rs_nama_tipe: { sumber: 'Rust Style Guide', bagian: 'Names', kutipan: 'Types shall be `UpperCamelCase`, Enum variants shall be `UpperCamelCase`,', arti: 'Nama struct, enum, trait, dan varian enum memakai UpperCamelCase: `DataResponden`, `StatusDokumen::Selesai`.', kode: ['non_camel_case_types'], url: SG + 'advice.html#names' },
  rs_nama_fungsi: { sumber: 'Rust Style Guide', bagian: 'Names', kutipan: 'Function and method names shall be `snake_case`, Local variables shall be `snake_case`,', arti: 'Fungsi, metode, variabel, dan field memakai snake_case. Compiler sendiri memberi peringatan `non_snake_case` bila dilanggar.', kode: ['non_snake_case'], url: SG + 'advice.html#names' },
  rs_konstanta: { sumber: 'Rust Style Guide', bagian: 'Names', kutipan: 'Constants (`const`s and immutable `static`s) shall be `SCREAMING_SNAKE_CASE`.', arti: 'Konstanta ditulis HURUF_BESAR dengan garis bawah: `const BATAS_LANSIA: u32 = 65;`.', kode: ['non_upper_case_globals'], url: SG + 'advice.html#names' },
  rs_needless_return: clippy('needless_return', 'return yang tidak perlu', 'Di akhir fungsi, tulis ekspresinya saja tanpa `return` dan tanpa titik koma. `return` dipakai untuk keluar lebih awal.'),
  rs_ptr_arg: clippy('ptr_arg', 'Parameter &String / &Vec', 'Terima `&str` alih-alih `&String`, dan `&[T]` alih-alih `&Vec<T>`. Fungsi jadi bisa menerima lebih banyak jenis masukan tanpa biaya tambahan.'),
  rs_len_zero: clippy('len_zero', 'Cek kosong dengan len', 'Tulis `v.is_empty()`, bukan `v.len() == 0`.'),
  rs_needless_range_loop: clippy('needless_range_loop', 'Loop indeks yang tidak perlu', 'Daripada `for i in 0..v.len() { v[i] }`, iterasi langsung: `for x in &v` atau `for (i, x) in v.iter().enumerate()`.'),
  rs_redundant_clone: clippy('redundant_clone', 'clone yang tidak perlu', '`.clone()` menyalin data di memori. Hapus bila nilai aslinya memang tidak dipakai lagi.'),
  rs_clone_on_copy: clippy('clone_on_copy', 'clone pada tipe Copy', 'Tipe kecil seperti `i32`, `f64`, `bool`, `char` otomatis tersalin; `.clone()` tidak diperlukan.'),
  rs_bool_comparison: clippy('bool_comparison', 'Membandingkan dengan true/false', 'Tulis `if aktif`, bukan `if aktif == true`.'),
  rs_needless_borrow: clippy('needless_borrow', 'Referensi yang tidak perlu', 'Tanda `&` tambahan pada nilai yang sudah berupa referensi tidak diperlukan.'),
  rs_single_char: clippy('single_char_pattern', 'Pola satu karakter', 'Untuk mencari satu karakter, pakai literal char `\',\'` alih-alih string `","`; lebih cepat.'),
  rs_manual_range: clippy('manual_range_contains', 'Cek rentang manual', 'Tulis `(15..65).contains(&umur)` alih-alih `umur >= 15 && umur < 65`.'),
  rs_collapsible_else_if: clippy('collapsible_else_if', 'else { if } bersarang', 'Gabungkan menjadi `else if` agar indentasi tidak bertambah.'),
  rs_new_without_default: clippy('new_without_default', 'new() tanpa Default', 'Bila struct punya `fn new()` tanpa argumen, implementasikan juga trait `Default`.'),
  rs_useless_vec: clippy('useless_vec', 'vec! yang tidak perlu', 'Bila data tidak perlu bertambah, pakai array `[1, 2, 3]` alih-alih `vec![1, 2, 3]`.'),
  rs_multiple_of: clippy('manual_is_multiple_of', 'Cek habis dibagi', 'Untuk bilangan tanpa tanda (`u32`, `u64`, …), tulis `n.is_multiple_of(3)` alih-alih `n % 3 == 0`. Maksudnya lebih jelas dan aman untuk pembagi 0.'),
  rs_uninlined: clippy('uninlined_format_args', 'Variable langsung di placeholder', 'Tulis `println!("{nama}")`, bukan `println!("{}", nama)`, bila isinya hanya sebuah variable.'),
  rs_unwrap: { sumber: 'Konvensi', bagian: 'unwrap di kode produksi', arti: '`unwrap()` membuat program panic bila nilainya `None`/`Err`. Boleh di contoh dan tes; di kode produksi tangani dengan `match`, `if let`, `?`, atau `unwrap_or`.', url: 'https://doc.rust-lang.org/book/ch09-03-to-panic-or-not-to-panic.html' },
};

/** Kode lint (dari hasil runner) → aturan, untuk menautkan catatan kualitas kode ke rujukannya. */
export const ATURAN_PER_KODE: Record<string, Aturan> = Object.fromEntries(
  [...Object.values(ATURAN), ...Object.values(ATURAN_RUST)].flatMap((a) => (a.kode ?? []).map((k) => [k, a] as const)),
);

export const labelAturan = (a: Aturan) => (a.sumber === 'PEP 8' ? `PEP 8 §${a.nomor}` : a.sumber);

export const SEMUA_ATURAN: Record<string, Aturan> = { ...ATURAN, ...ATURAN_RUST };
