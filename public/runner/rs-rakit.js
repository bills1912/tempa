/* Perakit program Rust untuk Tempa: dipakai rs-worker.js (browser) dan skrip uji lokal (Node).
 * Kode pengguna + modul harness + tes → satu crate biner; keluaran tes ditandai \u0001TEMPA\u0001. */
(function (akar) {
  'use strict';
  const KEPALA = '#![allow(dead_code, unused)]\n';
  const HARNESS = String.raw`
mod tempa {
    use std::panic;

    pub fn dekat(a: f64, b: f64) -> bool {
        (a - b).abs() <= 1e-6 * (1.0 + b.abs())
    }

    pub fn jalankan(daftar: &[(&str, fn())]) {
        panic::set_hook(Box::new(|_| {}));
        for (nama, f) in daftar {
            match panic::catch_unwind(*f) {
                Ok(()) => println!("\u{1}TEMPA\u{1}OK\u{1}{nama}"),
                Err(e) => {
                    let pesan = if let Some(s) = e.downcast_ref::<String>() {
                        s.clone()
                    } else if let Some(s) = e.downcast_ref::<&str>() {
                        s.to_string()
                    } else {
                        String::from("panic")
                    };
                    println!("\u{1}TEMPA\u{1}GAGAL\u{1}{nama}\u{1}{}", pesan.replace('\n', " | "));
                }
            }
        }
    }
}

macro_rules! tes {
    ($($nama:literal => $badan:block)*) => {
        fn main() {
            tempa::jalankan(&[$(($nama, { fn f() $badan f } as fn())),*]);
        }
    };
}
`;

  function tanpaKomentar(kode) {
    return kode
      .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
      .replace(/\/\/[^\n]*/g, '')
      .replace(/"(?:\\.|[^"\\])*"/g, '""');
  }

  function rakit(kode, tes) {
    const bersih = kode.replace(/\r\n?/g, '\n').replace(/\bfn\s+main\s*\(/g, 'fn __main_pengguna(');
    const nUser = bersih.split('\n').length;
    return { program: KEPALA + bersih + '\n' + HARNESS + '\n' + tes + '\n', offset: 1, nUser };
  }

  function bacaTes(stdout) {
    const tests = [];
    const sisa = [];
    for (const baris of String(stdout || '').split('\n')) {
      const i = baris.indexOf('\u0001TEMPA\u0001');
      if (i < 0) { sisa.push(baris); continue; }
      if (i > 0) sisa.push(baris.slice(0, i));
      const [status, name, msg] = baris.slice(i + 7).split('\u0001');
      tests.push(status === 'OK' ? { name, ok: true } : { name, ok: false, msg: (msg || 'gagal').slice(0, 400) });
    }
    return { tests, stdout: sisa.join('\n').replace(/\n+$/, '') };
  }

  function petakanBaris(teks, offset, nUser) {
    return String(teks || '')
      .replace(/src\/main\.rs:(\d+):(\d+)/g, (_, b, k) => {
        const n = Number(b) - offset;
        return n >= 1 && n <= nUser ? `baris ${n}:${k}` : 'kode tes Tempa';
      })
      .replace(/^(\s*)(\d+)( \|)/gm, (m, sp, b, bar) => {
        const n = Number(b) - offset;
        return n >= 1 ? sp + String(n).padStart(b.length) + bar : m;
      });
  }

  function bersihkanStderr(stderr, offset, nUser) {
    const baris = String(stderr || '').split('\n').filter((b) => !/^\s*(Compiling|Finished|Running|warning: unused|Blocking)\b/.test(b));
    const awal = baris.findIndex((b) => /^error/.test(b));
    const isi = (awal >= 0 ? baris.slice(awal) : baris).join('\n').trim();
    return petakanBaris(isi, offset, nUser).slice(0, 6000);
  }

  function bacaLint(stderr, offset, nUser) {
    const hasil = [];
    const blok = String(stderr || '').split(/\n(?=warning: |error: )/);
    for (const b of blok) {
      const m = b.match(/^warning: ([^\n]+)\n\s*--> src\/main\.rs:(\d+):(\d+)/);
      if (!m) continue;
      const line = Number(m[2]) - offset;
      if (line < 1 || line > nUser) continue;
      const nama = b.match(/#\[warn\(([\w:]+)\)\]/)?.[1] || b.match(/index\.html#(\w+)/)?.[1] || '';
      const code = nama ? (nama.includes('::') || !b.includes('rust-clippy') ? nama : 'clippy::' + nama) : 'lint';
      hasil.push({ line, code, msg: m[1] });
    }
    return hasil.slice(0, 40);
  }

  function bandingFormat(asli, rapi) {
    const a = asli.replace(/\r\n?/g, '\n').replace(/\s+$/, '').split('\n');
    const b = rapi.replace(/\s+$/, '').split('\n');
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (a[i] !== b[i]) return i + 1;
    }
    return 0;
  }

  const api = { KEPALA, HARNESS, tanpaKomentar, rakit, bacaTes, petakanBaris, bersihkanStderr, bacaLint, bandingFormat };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else akar.rakitRust = api;
})(typeof self !== 'undefined' ? self : globalThis);
