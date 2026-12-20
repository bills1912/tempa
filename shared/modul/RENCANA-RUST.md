# Rencana kurikulum Modul Rust (format materi + 5 task)

Prinsip:
- Setiap materi punya **5 task** terpisah (`modulTask()` di `tipe.ts`), id `rs-<modul>-<materi>-<task>`.
- Task **hanya boleh memakai konsep yang sudah diajarkan** (field `ajarkan` per materi). Dicek otomatis oleh
  `test/uji_modul_rust.ts` lewat `test/konsep_rust.ts` (keyword, macro, method, path, operator).
- Task awal (sebelum materi function return value) memakai `keluaran` (output `fn main` yang diharapkan) + `wajib`
  (regex yang harus ada di kode). Setelah function dengan return value diajarkan, task memakai `tes!`.
- Istilah teknis tetap English. Materi panjang & konseptual; contoh bisa dijalankan.
- Clippy: hindari `println!("{}", "literal")` (lint `print_literal`) di ref.

## Level 1 — Pemula
- R1 `rs-1` Langkah pertama: output, variable & angka
  1. Program pertama: `fn main` & `println!` — ajarkan: fn, println!
  2. Teks, escape & comment — ajarkan: print!, eprintln!
  3. Variable `let` & placeholder `{}` — ajarkan: let
  4. Angka & aritmetika (`i32`, `f64`, `/`, `%`, `{:.2}`) — ajarkan: i32, f64, %, u32, i64, u64
  5. `mut` & assignment — ajarkan: mut, +=, -=, *=, /=, %=
  6. Block, scope & shadowing — ajarkan: (block)
  7. `const` & type lain (`bool`, `char`, `u8`, `as`) — ajarkan: const, bool, char, true, false, u8, i8, i16, u16, f32, usize, as
- R2 `rs-2` Function
  1. Function tanpa parameter & memanggilnya
  2. Parameter (`&str`, angka)
  3. Return value `->` & expression (mulai pakai `tes!`)
  4. Statement vs expression, block expression, `return` lebih awal
  5. Function memanggil function, `String` & `format!`, `String::from`
- R3 `rs-3` Kondisi: perbandingan, `&&`/`||`/`!`, `if/else`, `else if`, `match` dasar
- R4 `rs-4` Perulangan: `loop`/`break`, `while`, `for` + range, `continue` + label, pola loop (akumulasi, String::new, push_str)
- R5 `rs-5` Tuple, array & teks: tuple, array, iterasi array, `char` & method, `&str` method dasar

## Level 2 — Dasar (menyusul)
- R6 ownership & borrowing, R7 struct & enum, R8 Option/Result & pattern, R9 Vec/HashMap/Set, R10 iterator & closure

## Level 3–5 (menyusul)
- R11 trait/generic/error/module, R12 lifetime/smart pointer/testing, R13 concurrency, R14 data science, R15 web

Status: Level 1–5 seluruhnya format baru (rust-l1-*, rust-l2-*, rust-l3-*, rust-l4-*, rust-l5-*). Berkas rust-1.ts … rust-9.ts tidak lagi terdaftar di MODUL; hanya dipakai sebagai sumber teks lewat rust-sumber.ts. Merapikan ref otomatis: node --experimental-strip-types test/rapikan_ref_baru.ts.
plus modul lama Level 2+ yang belum dikonversi.
