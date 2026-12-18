/**
 * Memeriksa bahwa setiap contoh kode Rust di materi yang bisa dijalankan memang terkompilasi
 * (setelah dibungkus fn main), dan contoh berjudul "Ditolak"/"Error" memang gagal.
 * Pakai: node --experimental-strip-types test/contoh_rust.ts [filter-id]
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { MODUL } from '../shared/modul/index.ts';
import { bisaDicoba, programContoh } from '../shared/modul/rust-contoh.ts';

const akar = fs.mkdtempSync(path.join(os.tmpdir(), 'tempa-contoh-'));
const CARGO = '[package]\nname = "contoh"\nversion = "0.1.0"\nedition = "2021"\n\n[dependencies]\nserde = { version = "1", features = ["derive"] }\nserde_json = "1"\n';
const saring = process.argv[2];
const SENGAJA = /^ditolak/i;
let gagal = 0, jumlah = 0;
const senyap: string[] = [];
const sudah = new Set<unknown>();

function kompilasi(kode: string, nama: string) {
  const dir = path.join(akar, nama);
  fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'src/main.rs'), '#![allow(dead_code, unused)]\n' + kode);
  if (/\bserde/.test(kode)) {
    fs.writeFileSync(path.join(dir, 'Cargo.toml'), CARGO);
    const k = spawnSync('cargo', ['build', '-q', '--target-dir', path.join(akar, 'target')], { cwd: dir, encoding: 'utf8' });
    return { ok: k.status === 0, stderr: k.stderr, bin: path.join(akar, 'target/debug/contoh') };
  }
  const k = spawnSync('rustc', ['--edition', '2021', 'src/main.rs', '-o', 'bin'], { cwd: dir, encoding: 'utf8' });
  return { ok: k.status === 0, stderr: k.stderr, bin: path.join(dir, 'bin') };
}

for (const m of MODUL.filter((x) => x.bahasa === 'rust')) {
  for (const p of m.pelajaran as any[]) {
    if (saring && !p.id.includes(saring)) continue;
    const materi = sudah.has(p.materi) ? [] : (p.materi ?? []);
    sudah.add(p.materi);
    const blok = [...materi, ...(p.panduan ?? [])];
    blok.forEach((b: any, i: number) => {
      if (b.t !== 'kode' || !bisaDicoba(b)) return;
      jumlah++;
      const program = programContoh(b);
      const k = kompilasi(program, `${p.id}-${i}`);
      const sengaja = SENGAJA.test(b.judul ?? '');
      if (sengaja && k.ok) {
        const j = spawnSync(k.bin, [], { encoding: 'utf8', timeout: 5000 });
        if (j.status === 0) { gagal++; console.log(`HARUS GAGAL ${p.id} #${i} "${b.judul}"`); }
      }
      if (!sengaja && !k.ok) {
        gagal++;
        const err = (k.stderr.match(/error(\[E\d+\])?:[^\n]*/g) ?? []).slice(0, 2).join(' | ');
        console.log(`GAGAL ${p.id} #${i} "${b.judul}": ${err}`);
      }
      if (!sengaja && k.ok) {
        const j = spawnSync(k.bin, [], { encoding: 'utf8', timeout: 5000 });
        if (j.status === 0 && !j.stdout.trim() && /fn main\(\) \{\n {4}\S/.test(program)) senyap.push(`${p.id} #${i} "${b.judul}"`);
        if (j.status !== 0) { gagal++; console.log(`PANIC ${p.id} #${i} "${b.judul}": ${(j.stderr || '').split('\n').find((x) => x.includes('panicked')) ?? j.stderr.slice(0, 200)}`); }
      }
    });
  }
}
if (senyap.length) console.log('Tanpa keluaran (pertimbangkan println!):\n  ' + senyap.join('\n  '));
console.log(`${jumlah} contoh, ${gagal} bermasalah`);
process.exit(gagal ? 1 : 0);
