/* Runner Rust — Web Worker terisolasi.
 * Kode dikompilasi & dijalankan di Rust Playground resmi (play.rust-lang.org), bukan di server Tempa.
 * CSP file ini hanya mengizinkan koneksi ke play.rust-lang.org (tanpa akses API aplikasi).
 * Tiga permintaan paralel: execute (tes), clippy (lint & gaya penamaan), format (rustfmt). */
'use strict';
importScripts('/runner/rs-rakit.js');
const R = self.rakitRust;
const PLAY = 'https://play.rust-lang.org';
const EDISI = '2021';

async function kirim(jalur, isi) {
  const res = await fetch(PLAY + jalur, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(isi) });
  if (!res.ok) throw new Error(`Rust Playground membalas ${res.status}`);
  return res.json();
}

async function cobaOpsional(janji) {
  try { return await janji; } catch { return null; }
}

self.onmessage = async (ev) => {
  const m = ev.data;
  if (!m || m.type !== 'run' || typeof m.code !== 'string' || typeof m.tests !== 'string') return;
  const mulai = Date.now();
  const selesai = (result) => self.postMessage({ type: 'result', id: m.id, result: { ...result, ms: Date.now() - mulai } });

  const tanpa = R.tanpaKomentar(m.code);
  const terlarang = (Array.isArray(m.forbid) ? m.forbid : []).filter((f) => typeof f === 'string' && f && tanpa.includes(f));
  if (terlarang.length) {
    selesai({ tests: [], error: `Latihan ini meminta kamu menulisnya sendiri. Bagian berikut tidak boleh dipakai: ${terlarang.join(', ')}` });
    return;
  }

  const contoh = m.contoh === true;
  const { program, offset, nUser } = R.rakit(m.code, contoh ? '' : m.tests);
  const eksekusi = kirim('/execute', { channel: 'stable', mode: 'debug', edition: EDISI, crateType: 'bin', tests: false, backtrace: false, code: program });
  const clippy = contoh ? null : cobaOpsional(kirim('/clippy', { channel: 'stable', edition: EDISI, crateType: 'bin', code: program }));
  const format = contoh ? null : cobaOpsional(kirim('/format', { channel: 'stable', edition: EDISI, code: m.code }));

  let hasil;
  try {
    hasil = await eksekusi;
  } catch (e) {
    selesai({ tests: [], error: 'Tidak bisa menghubungi Rust Playground (play.rust-lang.org). Periksa koneksi internet lalu coba lagi.\n' + (e && e.message ? e.message : '') });
    return;
  }

  const baca = R.bacaTes(hasil.stdout);
  const { tests, selesai: tuntas, panikMain } = baca;
  let stdout = baca.stdout;
  let error = null;
  if (panikMain) {
    const catatan = 'fn main berhenti karena panic: ' + panikMain;
    if (contoh) error = catatan;
    else stdout = (stdout ? stdout + '\n' : '') + '⚠ ' + catatan;
  }
  if (!tests.length && !tuntas) {
    const pesan = R.bersihkanStderr(hasil.stderr, offset, nUser);
    const saran = R.petunjuk(hasil.stderr);
    const awalan = saran.length ? 'Petunjuk:\n' + saran.map((x) => '• ' + x).join('\n') + '\n\n' : '';
    error = /error(\[E\d+\])?:/.test(pesan)
      ? 'Kompilasi gagal. ' + awalan + 'Pesan compiler (baca dari atas; nomor baris menunjuk kodemu):\n\n' + pesan
      : /timed out|killed|time limit/i.test(hasil.stderr + hasil.exitDetail)
        ? 'Waktu habis: program berjalan terlalu lama (cek loop yang tidak berhenti).'
        : 'Program berhenti sebelum tes selesai.\n\n' + pesan;
  }

  if (!contoh && !error) tests.unshift(...R.cekTambahan(m.code, baca.stdout, { wajib: m.wajib, keluaran: m.keluaran }));
  const lint = [];
  if (contoh) { selesai({ tests, stdout, error, lint }); return; }
  const [c, f] = await Promise.all([clippy, format]);
  if (c && typeof c.stderr === 'string') lint.push(...R.bacaLint(c.stderr, offset, nUser));
  let rapi;
  if (f && f.success && typeof f.code === 'string') {
    const baris = R.bandingFormat(m.code, f.code);
    if (baris) {
      lint.push({ line: baris, code: 'rustfmt', msg: 'Format belum sesuai rustfmt (gaya resmi Rust). Tekan "Rapikan dengan rustfmt" untuk memperbaiki otomatis.' });
      rapi = f.code;
    }
  }
  selesai({ tests, stdout, error, lint, rapi });
};
