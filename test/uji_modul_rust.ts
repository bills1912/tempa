/**
 * Verifikasi pelajaran Modul Belajar Rust secara lokal (butuh rustc, clippy-driver, rustfmt).
 * Ref: kompilasi bersih tanpa peringatan Clippy/rustc di baris pengguna, rustfmt --check lulus, semua tes OK.
 * Starter: tidak boleh lulus semua tes (boleh gagal kompilasi). Soal ujian: jawaban valid & tidak selalu opsi terpanjang.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MODUL } from '../shared/modul/index.ts';
import { SEMUA_ATURAN } from '../shared/modul/pep8.ts';
import { konsep } from './konsep_rust.ts';

await import('../public/runner/rs-rakit.js');
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const R = (globalThis as any).rakitRust;
const akar = fs.mkdtempSync(path.join(os.tmpdir(), 'tempa-rs-'));
const saring = process.argv[2];
let gagal = 0;
const catat = (id: string, pesan: string) => { gagal++; console.log('GAGAL', id, '\n  ' + pesan.slice(0, 1500).replace(/\n/g, '\n  ')); };

const CARGO = '[package]\nname = "coba"\nversion = "0.1.0"\nedition = "2021"\n\n[dependencies]\nserde = { version = "1", features = ["derive"] }\nserde_json = "1"\n';

type Opsi = { keluaran?: string; wajib?: { re: string; pesan: string }[] };

function jalankan(id: string, kode: string, tes: string, label: string, opsi: Opsi = {}) {
  const dir = path.join(akar, id + '-' + label);
  fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
  const { program, offset, nUser } = R.rakit(kode, tes);
  fs.writeFileSync(path.join(dir, 'src/main.rs'), program);
  const pakaiCrate = /\bserde(_json)?\b/.test(kode + tes);
  let k;
  let bin = './bin';
  if (pakaiCrate) {
    fs.writeFileSync(path.join(dir, 'Cargo.toml'), CARGO);
    k = spawnSync('cargo', ['clippy', '-q', '--message-format', 'human', '--target-dir', path.join(akar, 'target')], { cwd: dir, encoding: 'utf8' });
    if (k.status === 0) {
      const b = spawnSync('cargo', ['build', '-q', '--target-dir', path.join(akar, 'target')], { cwd: dir, encoding: 'utf8' });
      if (b.status !== 0) k = b;
    }
    bin = path.join(akar, 'target/debug/coba');
  } else {
    k = spawnSync('clippy-driver', ['--edition', '2021', 'src/main.rs', '-o', 'bin'], { cwd: dir, encoding: 'utf8' });
  }
  if (k.status !== 0) return { kompilasi: false, stderr: R.bersihkanStderr(k.stderr, offset, nUser), lint: [], tests: [] };
  const lint = R.bacaLint(k.stderr, offset, nUser);
  const j = spawnSync(bin, [], { cwd: dir, encoding: 'utf8', timeout: 15000 });
  const baca = R.bacaTes(j.stdout);
  const tests = [...R.cekTambahan(kode, baca.stdout, opsi), ...baca.tests];
  return { kompilasi: true, stderr: '', lint, tests, stdout: baca.stdout };
}

const diajarkan = new Set<string>();
for (const m of MODUL.filter((x) => x.bahasa === 'rust')) {
  const materiPerId = new Map((m.materiList ?? []).map((mt) => [mt.id, mt]));
  for (const p of m.pelajaran) {
    const mt = p.modul?.materi ? materiPerId.get(p.modul.materi.id) : undefined;
    if (mt && p.modul?.materi?.task === 1) for (const k of mt.ajarkan) diajarkan.add(k);
    if (mt) {
      const asing = [...new Set([...konsep(p.ref), ...konsep(p.starter)])].filter((k) => !diajarkan.has(k));
      if (asing.length) catat(p.id, 'memakai konsep yang belum diajarkan: ' + asing.join('  '));
      if (m.materiList && mt.task.length !== 5) catat(mt.id, `materi punya ${mt.task.length} task (harus 5)`);
    }
    if (saring && !p.id.includes(saring)) continue;
    const opsi: Opsi = { keluaran: p.keluaran, wajib: p.wajib };
    const ref = jalankan(p.id, p.ref, p.tests ?? '', 'ref', opsi);
    if (!ref.kompilasi) { catat(p.id, 'ref gagal kompilasi:\n' + ref.stderr); continue; }
    if (!ref.tests.length || ref.tests.some((t: { ok: boolean }) => !t.ok)) catat(p.id, 'ref gagal tes: ' + JSON.stringify(ref.tests.filter((t: { ok: boolean }) => !t.ok)));
    if (ref.lint.length) catat(p.id, 'ref punya peringatan: ' + JSON.stringify(ref.lint));
    const fmtFile = path.join(akar, p.id + '-fmt.rs');
    fs.writeFileSync(fmtFile, p.ref);
    const f = spawnSync('rustfmt', ['--check', '--edition', '2021', fmtFile], { encoding: 'utf8' });
    if (f.status !== 0) catat(p.id, 'ref belum rapi rustfmt:\n' + f.stdout);
    const st = jalankan(p.id, p.starter, p.tests ?? '', 'starter', opsi);
    if (st.kompilasi && st.tests.length && st.tests.every((t: { ok: boolean }) => t.ok)) catat(p.id, 'starter sudah lulus semua tes');
    for (const b of p.materi ?? []) if (b.t === 'pep8') {
      if (!b.aturan?.length) catat(p.id, 'blok gaya tanpa aturan');
      for (const a of b.aturan ?? []) if (!SEMUA_ATURAN[a]) catat(p.id, 'aturan tidak dikenal ' + a);
    }
    if (!p.panduan?.length) catat(p.id, 'panduan latihan kosong');
    console.log('OK', p.id, `${ref.tests.length} tes`);
  }
  const soal = m.ujian ?? [];
  if (soal.length < 10) catat(m.id, `ujian hanya ${soal.length} soal (min 10)`);
  let terpanjang = 0;
  soal.forEach((s, i) => {
    if (!(s.jawab >= 0 && s.jawab < s.opsi.length)) catat(m.id, `soal ${i + 1}: indeks jawaban salah`);
    const pj = s.opsi.map((o) => o.length);
    if (pj[s.jawab] === Math.max(...pj) && pj.filter((x) => x === pj[s.jawab]).length === 1) terpanjang++;
  });
  if (soal.length && terpanjang / soal.length > 0.4) catat(m.id, `jawaban benar terlalu sering opsi terpanjang (${terpanjang}/${soal.length})`);
}
fs.rmSync(akar, { recursive: true, force: true });
console.log('GAGAL', gagal);
process.exit(gagal ? 1 : 0);
