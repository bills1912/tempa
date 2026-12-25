/** Uji akun, kunci materi, dan pembayaran lewat server sementara + Midtrans/Resend palsu. Jalankan: npm run test:jual */
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const PORT = 8795, PALSU = 8796, KUNCI = 'kunci-uji', S = `http://127.0.0.1:${PORT}`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uji-tempa-'));
const status = new Map<string, Record<string, unknown>>();
let surat = '';
const palsu = http.createServer((q, r) => {
  let b = ''; q.on('data', (d) => (b += d)); q.on('end', () => {
    r.setHeader('Content-Type', 'application/json');
    if (q.url!.startsWith('/snap')) { const d = JSON.parse(b).transaction_details; status.set(d.order_id, { order_id: d.order_id, status_code: '201', transaction_status: 'pending', gross_amount: `${d.gross_amount}.00`, currency: 'IDR' }); return r.end(JSON.stringify({ redirect_url: `http://127.0.0.1:${PALSU}/bayar/${d.order_id}` })); }
    if (q.url!.startsWith('/v2/')) return r.end(JSON.stringify(status.get(q.url!.split('/')[2]!) ?? { status_code: '404' }));
    surat = b; r.end('{}');
  });
}).listen(PALSU);
const srv = spawn(process.execPath, ['--experimental-strip-types', '--disable-warning=ExperimentalWarning', 'server/index.ts'], {
  stdio: ['ignore', 'ignore', 'inherit'],
  env: { ...process.env, DATA_DIR: dir, PORT: String(PORT), SETUP_TOKEN: 'uji', NODE_ENV: 'development', MIDTRANS_SERVER_KEY: KUNCI, MIDTRANS_SNAP_URL: `http://127.0.0.1:${PALSU}`, MIDTRANS_API_URL: `http://127.0.0.1:${PALSU}`, RESEND_API_KEY: 'uji', EMAIL_PENGIRIM: 'uji@contoh.id', RESEND_URL: `http://127.0.0.1:${PALSU}/email`, ALAMAT_SITUS: S, CADANGAN_URL: '', TURNSTILE_SITE_KEY: '', TURNSTILE_SECRET_KEY: '' },
});
let n = 0, gagal = 0;
const cek = (nama: string, ok: unknown) => { n++; if (!ok) { gagal++; console.error('GAGAL', nama); } };
type Balas = { s: number; d: any; kue: string };
async function minta(cara: string, url: string, isi?: unknown, kue = ''): Promise<Balas> {
  const r = await fetch(S + '/api' + url, { method: cara, headers: { ...(cara !== 'GET' ? { 'Content-Type': 'application/json' } : {}), cookie: kue }, body: isi ? JSON.stringify(isi) : undefined });
  const t = await r.text(); let d: unknown = t; try { d = JSON.parse(t); } catch { /* */ }
  return { s: r.status, d, kue: (r.headers.getSetCookie()[0] ?? '').split(';')[0]! };
}
const SANDI = 'KataSandiUji-12345';
const daftar = (u: string, x: object = {}) => minta('POST', '/auth/daftar', { nama: u, username: u, sandi: SANDI, email: `${u}@contoh.id`, ...x });
const kabar = (kode: string, jumlah: string, kunci = KUNCI) => minta('POST', '/bayar/midtrans', { order_id: kode, status_code: '200', gross_amount: jumlah, signature_key: crypto.createHash('sha512').update(kode + '200' + jumlah + kunci).digest('hex') });
try {
  for (let i = 0; i < 80; i++) { try { await fetch(S + '/api/auth/saya'); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }
  const a = (await daftar('ujiadmin', { kode_setup: 'uji' })).kue;
  cek('admin', a);
  cek('mode awal daftar tunggu', (await minta('GET', '/auth/saya')).d.jual.mode === 'tunggu');
  await minta('PUT', '/admin/pengaturan', { mode_pendaftaran: 'terbuka' }, a);
  cek('daftar tanpa email ditolak', (await daftar('tanpa', { email: '' })).s === 400);
  const u = (await daftar('budi')).kue, v = (await daftar('sari')).kue;
  cek('email ganda ditolak', (await daftar('budi2', { email: 'BUDI@contoh.id' })).s === 400);

  const { PELAJARAN_MODUL } = await import('../shared/modul/index.ts');
  const { TANTANGAN, KISAH } = await import('../shared/kurikulum/index.ts');
  const { KURSUS, pelajaranKursus } = await import('../shared/akademi/index.ts');
  const { soalGratis, pelajaranGratis } = await import('../shared/paket.ts');
  const semua = [...TANTANGAN, ...KISAH, ...PELAJARAN_MODUL], pro = semua.find((c) => !soalGratis(c))!, gratis = semua.find((c) => soalGratis(c))!;
  cek('tanpa akun ditolak', (await minta('GET', `/isi/soal/${pro.id}`)).s === 401);
  cek('sebelum dibuka semua terbuka', (await minta('GET', `/isi/soal/${pro.id}`, undefined, u)).s === 200);
  cek('bukan admin', (await minta('PUT', '/admin/penjualan', { mode: 'buka' }, u)).s === 403);
  cek('belum bisa beli', (await minta('POST', '/bayar/pesan', { paket: 'bulanan', setuju: true }, u)).s === 403);
  cek('syarat belum lengkap', (await minta('PUT', '/admin/penjualan', { mode: 'buka' }, a)).s === 400);
  cek('dibuka', (await minta('PUT', '/admin/penjualan', { mode: 'buka', kontak: 'halo@contoh.id', penjual: 'Uji' }, a)).s === 200);

  let bocor = 0, salahKunci = 0;
  for (const c of semua.filter((c, i) => i % 3 === 0 || (soalGratis(c) && i % 2))) { const r = await minta('GET', `/isi/soal/${c.id}`, undefined, u); if ((r.s === 200) !== soalGratis(c)) salahKunci++; if (r.s === 200 && r.d.ref && !['sql', 'sparql'].includes(c.lang)) bocor++; }
  cek(`kunci soal (${salahKunci})`, !salahKunci); cek('solusi tidak ikut terkirim', !bocor);
  for (const l of KURSUS.flatMap(pelajaranKursus)) cek('kunci akademi ' + l.id, ((await minta('GET', `/isi/pelajaran/${l.id}`, undefined, u)).s === 200) === pelajaranGratis(l.id));
  cek('solusi pro terkunci', (await minta('GET', `/isi/soal/${pro.id}/solusi`, undefined, u)).s === 402);
  cek('solusi gratis', (await minta('GET', `/isi/soal/${gratis.id}/solusi`, undefined, u)).d.ref);
  cek('admin penuh', (await minta('GET', `/isi/soal/${pro.id}`, undefined, a)).s === 200);

  cek('harus setuju', (await minta('POST', '/bayar/pesan', { paket: 'bulanan' }, u)).s === 400);
  const p = (await minta('POST', '/bayar/pesan', { paket: 'bulanan', setuju: true, jumlah: 1 }, u)).d;
  cek('harga dari server', p.jumlah === 59000 && p.tautan);
  cek('pesanan dipakai ulang', (await minta('POST', '/bayar/pesan', { paket: 'bulanan', setuju: true }, u)).d.kode === p.kode);
  cek('pesanan orang lain', (await minta('POST', `/bayar/pesanan/${p.kode}/periksa`, {}, v)).s === 404);
  cek('tanda tangan palsu', (await kabar(p.kode, '59000.00', 'salah')).s === 403);
  const akses = async (k: string) => (await minta('GET', `/isi/soal/${pro.id}`, undefined, k)).s === 200;
  await kabar(p.kode, '59000.00'); cek('kabar sah tetapi Midtrans bilang pending', !(await akses(u)));
  const st = status.get(p.kode)!;
  Object.assign(st, { transaction_status: 'settlement', status_code: '200', gross_amount: '1000.00' });
  await kabar(p.kode, '59000.00'); cek('jumlah tidak cocok', !(await akses(u)));
  st.gross_amount = '59000.00'; st.fraud_status = 'challenge';
  await kabar(p.kode, '59000.00'); cek('menunggu tinjauan fraud', !(await akses(u)));
  st.fraud_status = 'accept';
  await kabar(p.kode, '59000.00'); cek('lunas', await akses(u));
  const sampai = (await minta('GET', '/bayar/saya', undefined, u)).d.sampai;
  await kabar(p.kode, '59000.00'); await kabar(p.kode, '59000.00');
  cek('masa aktif tidak bertambah dua kali', (await minta('GET', '/bayar/saya', undefined, u)).d.sampai === sampai && Math.abs(sampai - Date.now() - 30 * 864e5) < 60e3);
  cek('orang lain tetap terkunci', !(await akses(v)));
  st.transaction_status = 'refund'; await kabar(p.kode, '59000.00'); cek('refund mencabut akses', !(await akses(u)));

  const t = (await minta('POST', '/admin/undangan', { peran: 'mentor', organisasi: 'Kelas A' }, a)).d.token;
  const m = (await daftar('mentora', { undangan: t })).kue;
  const t2 = (await minta('POST', '/admin/undangan', { peran: 'pelajar', organisasi: 'Kelas A' }, a)).d.token;
  await daftar('murida', { undangan: t2 });
  const tim = (await minta('GET', '/tim', undefined, m)).d as { username: string }[];
  cek('mentor hanya melihat kelasnya', Array.isArray(tim) && tim.some((x) => x.username === 'murida') && !tim.some((x) => ['budi', 'sari'].includes(x.username)));

  const prog = (id: string) => ({ progres: { v: 2, terbaik: { [id]: { s: 5, p: 1, n: 1, at: 1 } } } });
  await minta('PUT', '/progres', prog(semua[0]!.id), v); await minta('PUT', '/progres', prog(semua[1]!.id), v);
  cek('progres dua perangkat digabung', Object.keys((await minta('GET', '/progres', undefined, v)).d.progres.terbaik).length === 2);
  await minta('DELETE', '/progres', undefined, v);
  cek('progres terhapus', !Object.keys((await minta('GET', '/progres', undefined, v)).d.progres.terbaik).length);

  cek('lupa: email asing tetap 200', (await minta('POST', '/auth/lupa', { email: 'asing@contoh.id' })).s === 200);
  cek('lupa: tidak ada surat', !surat.includes('atur-ulang'));
  await minta('POST', '/auth/lupa', { email: 'sari@contoh.id' }); await new Promise((r) => setTimeout(r, 300));
  const tok = surat.match(/atur-ulang#([\w-]+)/)?.[1];
  cek('surat pemulihan', tok);
  cek('token palsu', (await minta('POST', '/auth/atur-ulang', { token: 'x'.repeat(43), sandi: 'SandiBaru-9988' })).s >= 400);
  cek('sandi diganti', (await minta('POST', '/auth/atur-ulang', { token: tok, sandi: 'SandiBaru-9988' })).s === 200);
  cek('token sekali pakai', (await minta('POST', '/auth/atur-ulang', { token: tok, sandi: 'SandiLain-9988' })).s >= 400);
  cek('sesi lama dicabut', (await minta('GET', '/progres', undefined, v)).s === 401);
  const v2 = (await minta('POST', '/auth/masuk', { username: 'sari', sandi: 'SandiBaru-9988' })).kue;
  cek('masuk dengan sandi baru', v2);
  cek('hapus akun perlu sandi', (await minta('POST', '/akun/hapus', { sandi: 'salah' }, v2)).s === 400);
  cek('unduh data', (await minta('GET', '/akun/unduh', undefined, v2)).d.akun?.username === 'sari');
  cek('hapus akun', (await minta('POST', '/akun/hapus', { sandi: 'SandiBaru-9988' }, v2)).s === 200 && (await minta('GET', '/progres', undefined, v2)).s === 401);

  cek('tunggu tanpa izin', (await minta('POST', '/publik/tunggu', { email: 'x@contoh.id' })).s === 400);
  cek('tunggu', (await minta('POST', '/publik/tunggu', { email: 'x@contoh.id', setuju: true })).s === 200);
  const bk = (await minta('GET', '/publik/bongkar')).d as Record<string, unknown>[];
  cek('bongkar tanpa kunci jawaban', bk.length === 10 && bk.every((x) => !('baris' in x) && !('betul' in x) && !('sebab' in x)));
  cek('bongkar dinilai', typeof (await minta('POST', `/publik/bongkar/${bk[0]!.id}`, { baris: 0 })).d.benar === 'boolean');
  cek('cadangan hanya admin', (await minta('GET', '/admin/cadangan', undefined, u)).s === 403 && (await minta('GET', '/admin/cadangan', undefined, a)).s === 200);
  let k = 0; for (let i = 0; i < 9; i++) if ((await minta('PUT', '/akun/email', { email: 'b@contoh.id', sandi: 'salah' }, u)).s === 429) k++;
  cek('tebak sandi dibatasi', k > 0);
} finally { srv.kill(); palsu.close(); fs.rmSync(dir, { recursive: true, force: true }); }
console.log(gagal ? `${gagal} dari ${n} uji gagal` : `${n} uji lulus`);
process.exit(gagal ? 1 : 0);
