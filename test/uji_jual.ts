/** Uji akun, kunci materi, dan pembayaran lewat server sementara + Midtrans/Resend palsu. Jalankan: npm run test:jual */
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { DatabaseSync } from 'node:sqlite';

const PORT = 8795, PALSU = 8796, KUNCI = 'kunci-uji', S = `http://127.0.0.1:${PORT}`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'uji-tempa-'));
const status = new Map<string, Record<string, unknown>>();
let surat = '', snapMati = false;
const palsu = http.createServer((q, r) => {
  let b = ''; q.on('data', (d) => (b += d)); q.on('end', () => {
    r.setHeader('Content-Type', 'application/json');
    if (q.url!.startsWith('/snap') && snapMati) { r.statusCode = 401; return r.end('{}'); }
    if (q.url!.startsWith('/snap')) { const d = JSON.parse(b).transaction_details; status.set(d.order_id, { order_id: d.order_id, status_code: '201', transaction_status: 'pending', gross_amount: `${d.gross_amount}.00`, currency: 'IDR' }); return r.end(JSON.stringify({ redirect_url: `http://127.0.0.1:${PALSU}/snap/v4/redirection/aaaaaaaa-1111-2222-3333-${d.order_id.slice(-10).toLowerCase()}00` })); }
    if (q.url!.startsWith('/v2/')) return r.end(JSON.stringify(status.get(q.url!.split('/')[2]!) ?? { status_code: '404' }));
    surat = b; r.end('{}');
  });
}).listen(PALSU);
const RAHASIA_MASTER = 'rahasia-master-untuk-uji-saja-1234567890';
const srv = spawn(process.execPath, ['--experimental-strip-types', '--disable-warning=ExperimentalWarning', 'server/index.ts'], {
  stdio: ['ignore', 'ignore', 'inherit'],
  env: { ...process.env, DATA_DIR: dir, PORT: String(PORT), SETUP_TOKEN: 'uji', NODE_ENV: 'development', MIDTRANS_PRODUKSI: '1', MIDTRANS_SERVER_KEY: KUNCI, MIDTRANS_CLIENT_KEY: 'klien-uji', MIDTRANS_SNAP_URL: `http://127.0.0.1:${PALSU}`, MIDTRANS_API_URL: `http://127.0.0.1:${PALSU}`, RESEND_API_KEY: 'uji', EMAIL_PENGIRIM: 'uji@contoh.id', RESEND_URL: `http://127.0.0.1:${PALSU}/email`, ALAMAT_SITUS: S, CADANGAN_URL: '', MASTER_API_SECRET: RAHASIA_MASTER, TURNSTILE_SITE_KEY: '', TURNSTILE_SECRET_KEY: '' },
});
let n = 0, gagal = 0;
const cek = (nama: string, ok: unknown) => { n++; if (!ok) { gagal++; console.error('GAGAL', nama); } };
type Balas = { s: number; d: any; kue: string };
let ip = '10.0.0.1';
async function minta(cara: string, url: string, isi?: unknown, kue = ''): Promise<Balas> {
  const r = await fetch(S + '/api' + url, { method: cara, headers: { ...(cara !== 'GET' ? { 'Content-Type': 'application/json' } : {}), cookie: kue, 'x-real-ip': ip }, body: isi ? JSON.stringify(isi) : undefined });
  const t = await r.text(); let d: unknown = t; try { d = JSON.parse(t); } catch { /* */ }
  return { s: r.status, d, kue: (r.headers.getSetCookie()[0] ?? '').split(';')[0]! };
}
async function master(cara: string, url: string, isi?: unknown) {
  const b = isi ? JSON.stringify(isi) : '', w = Date.now(), nonce = crypto.randomUUID();
  const tanda = crypto.createHmac('sha256', RAHASIA_MASTER).update(`${cara}\n/api${url}\n${w}\n${nonce}\n${crypto.createHash('sha256').update(b).digest('hex')}`).digest('hex');
  const r = await fetch(S + '/api' + url, { method: cara, headers: { 'Content-Type': 'application/json', 'x-master-waktu': String(w), 'x-master-nonce': nonce, 'x-master-tanda': tanda }, body: b || undefined });
  return { s: r.status, d: await r.json() as any };
}
const SANDI = 'KataSandiUji-12345';
const daftar = (u: string, x: object = {}) => minta('POST', '/auth/daftar', { nama: u, username: u, sandi: SANDI, email: `${u}@contoh.id`, ...x });
const kabar = (kode: string, jumlah: string, kunci = KUNCI) => minta('POST', '/bayar/midtrans', { order_id: kode, status_code: '200', gross_amount: jumlah, signature_key: crypto.createHash('sha512').update(kode + '200' + jumlah + kunci).digest('hex') });
const BANK = JSON.parse(fs.readFileSync('server/data/ujian.json', 'utf8')) as { kode: string; data?: string; jawab: string }[];
const BK = JSON.parse(fs.readFileSync('server/data/bongkar.json', 'utf8')) as { id: string; baris: number[]; pro?: boolean }[];
async function ujiUjian(k: string) {
  const b = (await minta('GET', '/isi/bongkar', undefined, k)).d;
  cek('bongkar pro tanpa kunci', b.soal.length === 20 && b.soal.every((x: object) => !('baris' in x) && !('betul' in x) && !('sebab' in x)));
  cek('soal pro tidak bisa lewat jalur publik', (await minta('POST', '/publik/bongkar/count-bintang', { baris: 2 })).s === 404);
  cek('bongkar pro salah', (await minta('POST', '/isi/bongkar/count-bintang', { baris: 3 }, k)).d.benar === false);
  await minta('POST', '/isi/bongkar/count-bintang', { baris: 2 }, k);
  cek('jawaban pertama yang dicatat', (await minta('GET', '/isi/bongkar', undefined, k)).d.jawab['count-bintang'].benar === false);
  const kerjakan = async (salah: number) => {
    const m = (await minta('POST', '/ujian/python/mulai', {}, k)).d;
    const jawab = m.soal.map((s: any) => (s.jenis === 'bongkar' ? BK.find((x) => x.id === s.id)!.baris[0] ?? 0 : BANK.find((x) => x.kode === s.kode && x.data === s.data)!.jawab));
    cek('30 soal tanpa kunci', m.soal.length === 30 && m.soal.every((s: object) => !('jawab' in s) && !('baris' in s)));
    for (let i = salah; i < 30; i++) await minta('PUT', `/ujian/${m.id}/jawab`, { nomor: i, jawab: typeof jawab[i] === 'string' ? ` ${jawab[i].replace(/, /g, ',').replace(/'/g, '"')} ` : jawab[i] }, k);
    return m;
  };
  const m = await kerjakan(7);
  cek('memuat ulang melanjutkan ujian yang sama', (await minta('POST', '/ujian/python/mulai', {}, k)).d.id === m.id);
  cek('nomor tidak valid', (await minta('PUT', `/ujian/${m.id}/jawab`, { nomor: 30, jawab: 'x' }, k)).s === 400);
  const h = (await minta('POST', `/ujian/${m.id}/selesai`, {}, k)).d;
  cek('23 benar belum lulus', h.terakhir.skor === 23 && !h.sertifikat);
  cek('jeda 24 jam', (await minta('POST', '/ujian/python/mulai', {}, k)).s === 429);
  cek('jawaban setelah selesai ditolak', (await minta('PUT', `/ujian/${m.id}/jawab`, { nomor: 0, jawab: 'x' }, k)).s === 409);
  sql((d) => d.exec('UPDATE ujian SET mulai = mulai - 90000000, batas = batas - 90000000'));
  const m2 = await kerjakan(6);
  const kunci = (x: any) => x.soal.map((s: any) => s.kode + s.data).join();
  cek('percobaan kedua soalnya lain', kunci(m) !== kunci(m2) && !m2.soal.some((s: any) => s.jenis === 'output' && m.soal.some((y: any) => y.kode === s.kode && y.data === s.data)));
  sql((d) => d.prepare('UPDATE ujian SET batas = ? WHERE id = ?').run(Date.now() - 60e3, m2.id));
  const h2 = (await minta('GET', '/ujian/python', undefined, k)).d;
  cek('waktu habis tetap dinilai, 24 benar lulus', h2.sertifikat?.skor === 24);
  const sp = (await minta('GET', `/publik/sertifikat/${h2.sertifikat.kode.toLowerCase()}`)).d;
  cek('sertifikat bisa diperiksa tanpa akun', sp.nama === 'budi' && sp.total === 30 && !('pengguna_id' in sp));
  cek('kode palsu', (await minta('GET', '/publik/sertifikat/TMP-AAAAA-AAAAA')).s === 404);
  cek('sudah lulus', (await minta('POST', '/ujian/python/mulai', {}, k)).s === 409);
}
async function ujiKode(k: string, a: string) {
  const buat = (x: object) => minta('POST', '/admin/kode', x, a), tukar = (kode: string, kue: string) => minta('POST', '/bayar/kode/tukar', { kode }, kue);
  const tim = (await buat({ jenis: 'akses', nilai: 30, kuota: 1, organisasi: 'Kampus Uji' })).d.kode;
  cek('kode akses acak', /^TIM-[A-Z0-9]{5}-[A-Z0-9]{5}$/.test(tim));
  cek('kode hanya admin', (await minta('POST', '/admin/kode', { jenis: 'akses', nilai: 30, kuota: 1 }, k)).s === 403);
  cek('kode tidak valid ditolak', (await buat({ jenis: 'diskon', nilai: 95, kuota: 5, kode: 'BESAR' })).s === 400 && (await buat({ jenis: 'akses', nilai: 0, kuota: 1 })).s === 400);
  const awal = (await minta('GET', '/bayar/saya', undefined, k)).d.sampai ?? 0;
  cek('cek kode tidak mengaktifkan', (await minta('POST', '/bayar/kode', { kode: tim }, k)).d.organisasi === 'Kampus Uji' && ((await minta('GET', '/bayar/saya', undefined, k)).d.sampai ?? 0) === awal);
  const t = await tukar(tim.toLowerCase(), k);
  cek('kode akses menambah 30 hari', t.s === 200 && Math.abs(t.d.sampai - Math.max(Date.now(), awal) - 30 * 864e5) < 60e3);
  cek('kode akses sekali per orang', (await tukar(tim, k)).s === 409);
  cek('kuota kode akses habis', (await tukar(tim, a)).s === 410);
  await buat({ jenis: 'diskon', nilai: 25, kuota: 1, kode: 'awal tahun' });
  cek('kode diskon bukan kode akses', (await tukar('AWALTAHUN', k)).s === 400);
  const harga = (await minta('GET', '/bayar/saya', undefined, k)).d.harga['pro-12'];
  const o = (await minta('POST', '/bayar/pesan', { paket: 'pro-12', setuju: true, lewat: 'wa', kode: 'AWALTAHUN' }, k)).d;
  cek('diskon 25% dan jalur WhatsApp', o.gerbang === 'manual' && o.jumlah === harga - Math.round(harga * 0.25));
  const iv = (await minta('GET', `/bayar/pesanan/${o.kode}/invoice`, undefined, k)).d;
  cek('invoice memuat diskon', iv.potongan + iv.jumlah === harga && iv.kodeDiskon === 'AWALTAHUN');
  await minta('POST', `/admin/pesanan/${o.kode}/lunas`, {}, a);
  cek('diskon tidak bisa dipakai lagi', (await minta('POST', '/bayar/pesan', { paket: 'pro-1', setuju: true, kode: 'AWALTAHUN' }, k)).s === 409);
  await buat({ jenis: 'diskon', nilai: 10, kuota: 9, kode: 'MATI10' }); await minta('PUT', '/admin/kode/MATI10', { aktif: false }, a);
  cek('kode mati ditolak', (await minta('POST', '/bayar/kode', { kode: 'MATI10' }, k)).s === 404);
  await minta('POST', '/publik/jejak', { nama: 'depan' }); await minta('POST', '/publik/jejak', { nama: 'sembarang' });
  const c = (await minta('GET', '/admin/penjualan', undefined, a)).d;
  cek('corong penjualan', c.corong.depan === 1 && c.corong.lunas >= 1 && c.corong.pendapatan >= o.jumlah && !JSON.stringify(c.kejadian).includes('sembarang'));
}
async function ujiVarian(u: string, a: string, semua: any[]) {
  const { butuhSoal } = await import('../shared/paket.ts');
  const [reg, pro] = [1, 2].map((t) => semua.find((c) => butuhSoal(c) === t)!.id), HARI = 864e5;
  const buka = async (id: string) => (await minta('GET', `/isi/soal/${id}`, undefined, u)).s === 200, status = async () => (await minta('GET', '/bayar/saya', undefined, u)).d;
  const beli = async (paket: string) => { const o = (await minta('POST', '/bayar/pesan', { paket, setuju: true, lewat: 'wa' }, u)).d; await minta('POST', `/admin/pesanan/${o.kode}/lunas`, {}, a); return o; };
  const dekat = (x: number, hari: number) => Math.abs(x - Date.now() - hari * HARI) < 60e3;
  cek('tanpa paket: Reguler terkunci', !(await buka(reg)) && /paket Reguler/.test(JSON.stringify((await minta('GET', `/isi/soal/${reg}`, undefined, u)).d)));
  const r = await beli('reguler-1'); let s = await status();
  cek('Reguler 59.000 per bulan', r.jumlah === 59000 && s.tingkat === 1 && s.aktif.varian === 'reguler' && dekat(s.aktif.sampai, 30));
  cek('Reguler tidak membuka isi Pro', (await buka(reg)) && !(await buka(pro)) && /paket Pro/.test(JSON.stringify((await minta('GET', `/isi/soal/${pro}`, undefined, u)).d)));
  cek('Reguler tidak membuka ujian', (await minta('POST', '/ujian/python/mulai', {}, u)).s === 402 && (await minta('GET', '/isi/bongkar', undefined, u)).s === 402 && (await minta('GET', '/isi/ujian/py-fungsi', undefined, u)).s !== 402);
  const p = await beli('pro-6'); s = await status();
  cek('naik ke Pro, sisa Reguler ditunda', s.tingkat === 2 && dekat(s.aktif.sampai, 180) && dekat(s.nanti, 210) && (await buka(pro)));
  await minta('POST', `/admin/pesanan/${p.kode}/refund`, {}, a); s = await status();
  cek('refund Pro mengembalikan Reguler semula', s.tingkat === 1 && dekat(s.aktif.sampai, 30));
  await minta('POST', `/admin/pesanan/${r.kode}/refund`, {}, a); cek('refund Reguler', (await status()).tingkat === 0);
  const p2 = await beli('pro-1'), r2 = await beli('reguler-12'); s = await status();
  cek('Reguler menunggu Pro habis', s.aktif.varian === 'pro' && dekat(s.aktif.sampai, 30) && dekat(s.nanti, 395));
  for (const o of [r2, p2]) await minta('POST', `/admin/pesanan/${o.kode}/refund`, {}, a);
  cek('paket lama dan asal ditolak', (await minta('POST', '/bayar/pesan', { paket: 'tahunan', setuju: true }, u)).s === 400 && (await minta('POST', '/bayar/pesan', { paket: 'toString', setuju: true }, u)).s === 400);
  const o = (await minta('POST', '/bayar/pesan', { paket: 'pro-1', setuju: true, lewat: 'wa' }, u)).d;
  sql((d) => d.prepare("UPDATE pesanan SET paket = 'tahunan', hari = 365 WHERE kode = ?").run(o.kode)); await minta('POST', `/admin/pesanan/${o.kode}/lunas`, {}, a); s = await status();
  cek('pesanan lama tetap Pro', s.aktif.varian === 'pro' && dekat(s.aktif.sampai, 365)); await minta('POST', `/admin/pesanan/${o.kode}/refund`, {}, a);
  const k = (await minta('POST', '/admin/kode', { jenis: 'akses', varian: 'reguler', nilai: 10, kuota: 1 }, a)).d.kode; await minta('POST', '/bayar/kode/tukar', { kode: k }, u); s = await status();
  cek('kode akses Reguler', s.tingkat === 1 && dekat(s.aktif.sampai, 10)); sql((d) => d.prepare('UPDATE pengguna SET reguler_sampai = NULL').run());
}
async function ujiBatasKabar(kode: string) { let s = 0; for (let i = 0; i < 25; i++) s = (await kabar(kode, '1.00', 'salah')).s; cek('kabar palsu beruntun dibatasi', s === 429); }
async function ujiSertifikatModul(k: string, a: string) {
  const id = async (x: string) => { const { MODUL_PER_ID } = await import('../shared/modul/index.ts'); return MODUL_PER_ID.get(x)!.pelajaran.map((c) => c.id); };
  const simpan = (ids: string[], kue: string) => minta('PUT', '/progres', { progres: { terbaik: Object.fromEntries(ids.map((x) => [x, { s: 1, p: 5, n: 5, at: 1 }])) } }, kue);
  const ambil = (m: string, kue: string) => minta('POST', `/sertifikat-saya/modul/${m}`, {}, kue);
  const satu = await id('py-langkah'), pro = await id('rs-milik');
  await simpan(satu.slice(1), k);
  cek('modul belum selesai ditolak', (await ambil('py-langkah', k)).s === 409);
  await simpan([satu[0]!], k);
  const s = await ambil('py-langkah', k), s2 = await ambil('py-langkah', k);
  cek('sertifikat modul terbit sekali', s.s === 200 && s.d.kode === s2.d.kode && s.d.jenis === 'modul' && s.d.total === satu.length);
  const pub = (await minta('GET', `/publik/sertifikat/${s.d.kode}`)).d;
  cek('sertifikat modul bisa diperiksa', pub.jenis === 'modul' && pub.judul.length === 2 && pub.bahasa === 'python' && !('pengguna_id' in pub));
  const masa = (await minta('GET', '/bayar/saya', undefined, k)).d.aktif?.sampai ?? 0;
  sql((d) => d.prepare("UPDATE pengguna SET langganan_sampai = 0 WHERE username = 'budi'").run());
  await simpan(pro, k);
  cek('modul Pro perlu paket', (await ambil('rs-milik', k)).s === 402);
  sql((d) => d.prepare("UPDATE pengguna SET langganan_sampai = ? WHERE username = 'budi'").run(masa));
  cek('modul tidak dikenal', (await ambil('zzz', k)).s === 404 && (await minta('GET', '/ujian/sql', undefined, a)).s === 404);
  const m = (await minta('POST', '/ujian/rust/mulai', {}, a)).d, bank = JSON.parse(fs.readFileSync('server/data/ujian-rust.json', 'utf8')) as { kode: string; jawab: string }[];
  cek('ujian Rust 30 soal tanpa kunci', m.soal.length === 30 && m.bahasa === 'rust' && m.soal.every((x: any) => x.jenis === 'output' && !('jawab' in x)));
  for (let i = 0; i < 24; i++) await minta('PUT', `/ujian/${m.id}/jawab`, { nomor: i, jawab: bank.find((b) => b.kode === m.soal[i].kode)!.jawab }, a);
  const h = (await minta('POST', `/ujian/${m.id}/selesai`, {}, a)).d;
  cek('lulus ujian Rust', h.sertifikat?.skor === 24 && h.sertifikat.judul[0] === 'Rust');
  cek('ujian Python terpisah', !(await minta('GET', '/ujian/python', undefined, a)).d.sertifikat);
  cek('daftar sertifikat', (await minta('GET', '/sertifikat-saya', undefined, k)).d.daftar.length === 2);
}
async function ujiSandbox() {
  const dir2 = fs.mkdtempSync(path.join(os.tmpdir(), 'uji-sandbox-')), S2 = `http://127.0.0.1:${PORT + 2}`;
  const s2 = spawn(process.execPath, srv.spawnargs.slice(1), { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, DATA_DIR: dir2, PORT: String(PORT + 2), SETUP_TOKEN: 'uji', NODE_ENV: 'development', MIDTRANS_PRODUKSI: '', MIDTRANS_SERVER_KEY: KUNCI, MIDTRANS_CLIENT_KEY: 'klien-uji', MIDTRANS_SNAP_URL: `http://127.0.0.1:${PALSU}`, MIDTRANS_API_URL: `http://127.0.0.1:${PALSU}`, RESEND_API_KEY: '', CADANGAN_URL: '', TURNSTILE_SITE_KEY: '', TURNSTILE_SECRET_KEY: '' } });
  const m = async (cara: string, url: string, isi?: unknown, kue = '') => { const r = await fetch(S2 + '/api' + url, { method: cara, headers: { 'Content-Type': 'application/json', cookie: kue }, body: isi ? JSON.stringify(isi) : undefined }); return { d: await r.json() as any, kue: (r.headers.getSetCookie()[0] ?? '').split(';')[0]! }; };
  try {
    for (let i = 0; i < 80; i++) { try { await fetch(S2 + '/api/sehat'); break; } catch { await new Promise((r) => setTimeout(r, 150)); } }
    const x = { nama: 'uji', sandi: SANDI, email: 'uji@contoh.id' };
    const a = (await m('POST', '/auth/daftar', { ...x, username: 'bosuji', kode_setup: 'uji' })).kue;
    await m('PUT', '/admin/pengaturan', { mode_pendaftaran: 'terbuka' }, a); await m('PUT', '/admin/penjualan', { mode: 'buka' }, a);
    const u = (await m('POST', '/auth/daftar', { ...x, email: 'pembeli@contoh.id', username: 'pembeli' })).kue;
    const beli = (k: string) => m('POST', '/bayar/pesan', { paket: 'pro-1', setuju: true }, k);
    const pu = (await beli(u)).d, pa = (await beli(a)).d, su = (await m('GET', '/bayar/saya', undefined, u)).d;
    cek('sandbox: pembeli biasa tetap manual', pu.gerbang === 'manual' && !pu.token && !su.otomatis && !su.snap && su.instruksi);
    cek('sandbox: admin memakai jendela uji', pa.gerbang === 'sandbox' && pa.token && (await m('GET', '/bayar/saya', undefined, a)).d.uji);
    const d = new DatabaseSync(path.join(dir2, 'tempa-v2.db'));
    d.prepare("UPDATE pesanan SET gerbang = 'midtrans' WHERE kode = ?").run(pu.kode); d.close();
    status.set(pu.kode, { order_id: pu.kode, status_code: '200', transaction_status: 'settlement', gross_amount: `${pu.jumlah}.00`, currency: 'IDR' });
    await m('POST', `/bayar/pesanan/${pu.kode}/periksa`, {}, u);
    cek('sandbox: bayar simulasi tidak membuka Pro', !(await m('GET', '/bayar/saya', undefined, u)).d.aktif);
    status.set(pa.kode, { order_id: pa.kode, status_code: '200', transaction_status: 'settlement', gross_amount: `${pa.jumlah}.00`, currency: 'IDR' });
    cek('sandbox: admin bisa menguji sampai lunas', (await m('POST', `/bayar/pesanan/${pa.kode}/periksa`, {}, a)).d.status === 'lunas');
  } finally { s2.kill(); fs.rmSync(dir2, { recursive: true, force: true }); }
}
function sql(f: (d: DatabaseSync) => void) { const d = new DatabaseSync(path.join(dir, 'tempa-v2.db')); try { f(d); } finally { d.close(); } }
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
  const { butuhSoal, butuhPelajaran } = await import('../shared/paket.ts');
  const semua = [...TANTANGAN, ...KISAH, ...PELAJARAN_MODUL], pro = semua.find((c) => butuhSoal(c) === 2)!, gratis = semua.find((c) => !butuhSoal(c))!;
  cek('tanpa akun ditolak', (await minta('GET', `/isi/soal/${pro.id}`)).s === 401);
  cek('sebelum dibuka semua terbuka', (await minta('GET', `/isi/soal/${pro.id}`, undefined, u)).s === 200);
  cek('bukan admin', (await minta('PUT', '/admin/penjualan', { mode: 'buka' }, u)).s === 403);
  cek('belum bisa beli', (await minta('POST', '/bayar/pesan', { paket: 'pro-1', setuju: true }, u)).s === 403);
  await minta('PUT', '/admin/pengaturan', { mode_pendaftaran: 'undangan' }, a);
  cek('syarat belum lengkap', (await minta('PUT', '/admin/penjualan', { mode: 'buka' }, a)).s === 400);
  await minta('PUT', '/admin/pengaturan', { mode_pendaftaran: 'terbuka' }, a);
  cek('dibuka', (await minta('PUT', '/admin/penjualan', { mode: 'buka', kontak: 'halo@contoh.id', penjual: 'Uji' }, a)).s === 200);

  let bocor = 0, salahKunci = 0;
  for (const c of semua.filter((c, i) => i % 3 === 0 || (!butuhSoal(c) && i % 2))) { const r = await minta('GET', `/isi/soal/${c.id}`, undefined, u); if ((r.s === 200) === !!butuhSoal(c)) salahKunci++; if (r.s === 200 && r.d.ref && !['sql', 'sparql'].includes(c.lang)) bocor++; }
  cek(`kunci soal (${salahKunci})`, !salahKunci); cek('solusi tidak ikut terkirim', !bocor);
  for (const l of KURSUS.flatMap(pelajaranKursus)) cek('kunci akademi ' + l.id, ((await minta('GET', `/isi/pelajaran/${l.id}`, undefined, u)).s === 200) === !butuhPelajaran(l.id));
  cek('solusi pro terkunci', (await minta('GET', `/isi/soal/${pro.id}/solusi`, undefined, u)).s === 402);
  cek('solusi gratis', (await minta('GET', `/isi/soal/${gratis.id}/solusi`, undefined, u)).d.ref);
  cek('admin penuh', (await minta('GET', `/isi/soal/${pro.id}`, undefined, a)).s === 200);

  cek('harus setuju', (await minta('POST', '/bayar/pesan', { paket: 'pro-1' }, u)).s === 400);
  const p = (await minta('POST', '/bayar/pesan', { paket: 'pro-1', setuju: true, jumlah: 1 }, u)).d;
  cek('harga dari server', p.jumlah === 150000 && p.tautan);
  const sy = (await minta('GET', '/bayar/saya', undefined, u)).d;
  cek('jendela bayar di halaman', /^[0-9a-f-]{36}$/.test(p.token) && sy.snap.kunci === 'klien-uji' && !JSON.stringify(sy).includes(KUNCI));
  cek('CSP mengizinkan jendela bayar', ((await fetch(S + '/')).headers.get('content-security-policy') ?? '').includes(`127.0.0.1:${PALSU}`));
  cek('pesanan dipakai ulang', (await minta('POST', '/bayar/pesan', { paket: 'pro-1', setuju: true }, u)).d.kode === p.kode);
  cek('pesanan orang lain', (await minta('POST', `/bayar/pesanan/${p.kode}/periksa`, {}, v)).s === 404);
  cek('tanda tangan palsu, pesanan tidak dikenal', (await kabar('TMP-000000-TIDAKADA00', '150000.00', 'salah')).s === 403);
  const akses = async (k: string) => (await minta('GET', `/isi/soal/${pro.id}`, undefined, k)).s === 200;
  cek('tanda tangan palsu tidak membuka akses', (await kabar(p.kode, '150000.00', 'salah')).s === 200 && !(await akses(u)));
  await kabar(p.kode, '150000.00'); cek('kabar sah tetapi Midtrans bilang pending', !(await akses(u)));
  const st = status.get(p.kode)!;
  Object.assign(st, { transaction_status: 'settlement', status_code: '200', gross_amount: '1000.00' });
  await kabar(p.kode, '150000.00'); cek('jumlah tidak cocok', !(await akses(u)));
  st.gross_amount = '150000.00'; st.fraud_status = 'challenge';
  await kabar(p.kode, '150000.00'); cek('menunggu tinjauan fraud', !(await akses(u)));
  st.fraud_status = 'accept';
  cek('ujian terkunci sebelum bayar', (await minta('POST', '/ujian/python/mulai', {}, u)).s === 402 && (await minta('GET', '/isi/bongkar', undefined, u)).s === 402 && (await minta('POST', '/isi/bongkar/count-bintang', { baris: 2 }, u)).s === 402);
  await kabar(p.kode, '150000.00', 'kunci-tanda-berbeda'); cek('lunas walau Signature Secret Key berbeda', await akses(u));
  await ujiUjian(u);
  const sampai = (await minta('GET', '/bayar/saya', undefined, u)).d.aktif.sampai;
  await kabar(p.kode, '150000.00'); await kabar(p.kode, '150000.00');
  cek('masa aktif tidak bertambah dua kali', (await minta('GET', '/bayar/saya', undefined, u)).d.aktif.sampai === sampai && Math.abs(sampai - Date.now() - 30 * 864e5) < 60e3);
  cek('orang lain tetap terkunci', !(await akses(v)));
  st.transaction_status = 'refund'; await kabar(p.kode, '150000.00'); cek('refund mencabut akses', !(await akses(u)));
  ip = '10.0.0.3'; await ujiVarian(u, a, semua);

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
  let v2 = (await minta('POST', '/auth/masuk', { username: 'sari', sandi: 'SandiBaru-9988' })).kue;
  cek('masuk dengan sandi baru', v2);
  const pulih = (kode: string, sandi: string, username = 'sari') => minta('POST', '/auth/pulihkan', { username, kode, sandi });
  cek('kode perlu sandi', (await minta('POST', '/akun/kode-pemulihan', { sandi: 'salah' }, v2)).s === 400);
  const kd = (await minta('POST', '/akun/kode-pemulihan', { sandi: 'SandiBaru-9988' }, v2)).d.kode as string;
  cek('kode salah', (await pulih('AAAAA-AAAAA-AAAAA-AAAAA', 'SandiTiga-9988')).s === 403 && (await pulih('', 'SandiTiga-9988')).s === 403);
  cek('kode orang lain', (await pulih(kd, 'SandiTiga-9988', 'budi')).s === 403);
  cek('sandi lemah tidak menghabiskan kode', (await pulih(kd, '123')).s === 400);
  const rp = await pulih(kd.toLowerCase().replace(/-/g, ' '), 'SandiTiga-9988');
  cek('pulih dengan kode', rp.s === 200 && rp.d.kode !== kd && (await minta('GET', '/progres', undefined, v2)).s === 401);
  cek('kode sekali pakai', (await pulih(kd, 'SandiEmpat-9988')).s === 403);
  const idSari = ((await minta('GET', '/admin/pengguna', undefined, a)).d as { id: number; username: string }[]).find((x) => x.username === 'sari')!.id;
  cek('tautan sandi hanya admin', (await minta('POST', `/admin/pengguna/${idSari}/tautan-sandi`, {}, u)).s === 403);
  const ta = (await minta('POST', `/admin/pengguna/${idSari}/tautan-sandi`, {}, a)).d.token;
  cek('tautan admin dipakai', (await minta('POST', '/auth/atur-ulang', { token: ta, sandi: 'SandiBaru-9988' })).s === 200);
  v2 = (await minta('POST', '/auth/masuk', { username: 'sari', sandi: 'SandiBaru-9988' })).kue;
  cek('masuk lagi', v2);
  cek('hapus akun perlu sandi', (await minta('POST', '/akun/hapus', { sandi: 'salah' }, v2)).s === 400);
  cek('ganti nama', (await minta('PUT', '/akun/nama', { nama: 'Sari Dewi' }, v2)).s === 200 && (await minta('GET', '/auth/saya', undefined, v2)).d.pengguna.nama === 'Sari Dewi');
  cek('unduh data', (await minta('GET', '/akun/unduh', undefined, v2)).d.akun?.username === 'sari');
  cek('hapus akun', (await minta('POST', '/akun/hapus', { sandi: 'SandiBaru-9988' }, v2)).s === 200 && (await minta('GET', '/progres', undefined, v2)).s === 401);

  cek('tunggu tanpa izin', (await minta('POST', '/publik/tunggu', { email: 'x@contoh.id' })).s === 400);
  cek('tunggu', (await minta('POST', '/publik/tunggu', { email: 'x@contoh.id', setuju: true })).s === 200);
  const bk = (await minta('GET', '/publik/bongkar')).d as Record<string, unknown>[];
  cek('bongkar tanpa kunci jawaban', bk.length === 10 && bk.every((x) => !('baris' in x) && !('betul' in x) && !('sebab' in x)));
  cek('bongkar dinilai', typeof (await minta('POST', `/publik/bongkar/${bk[0]!.id}`, { baris: 0 })).d.benar === 'boolean');
  const isian = async () => Object.fromEntries((await master('GET', '/master/pengaturan')).d.bagian.flatMap((x: any) => x.isian).map((x: any) => [x.kunci, x.nilai]));
  const semula = await isian();
  cek('master melihat penjualan', semula.jual_mode && semula['harga_reguler-1'] > 0 && semula.kontak);
  cek('master mengubah harga', (await master('PATCH', '/master/pengaturan', { nilai: { 'harga_reguler-1': 75000 } })).s === 200 && (await isian())['harga_reguler-1'] === 75000);
  cek('master menolak harga salah', (await master('PATCH', '/master/pengaturan', { nilai: { 'harga_reguler-1': 5 } })).s === 400);
  await master('PATCH', '/master/pengaturan', { nilai: { mode_pendaftaran: 'undangan', jual_mode: 'tunggu' } });
  cek('master tidak bisa membuka tanpa pendaftaran', (await master('PATCH', '/master/pengaturan', { nilai: { jual_mode: 'buka' } })).s === 400);
  cek('master membuka penjualan', (await master('PATCH', '/master/pengaturan', { nilai: { jual_mode: 'buka', mode_pendaftaran: 'terbuka' } })).s === 200 && (await isian()).jual_mode === 'buka');
  await master('PATCH', '/master/pengaturan', { nilai: { 'harga_reguler-1': semula['harga_reguler-1'] } });
  await ujiSertifikatModul(u, a);
  await ujiBatasKabar(p.kode);
  await ujiKode(u, a);
  const inv = (kode: string, k: string) => minta('GET', `/bayar/pesanan/${kode}/invoice`, undefined, k);
  const kodeInv = (await minta('GET', '/bayar/saya', undefined, u)).d.pesanan[0].kode, iv = (await inv(kodeInv, u)).d;
  cek('invoice pemilik', iv.kode === kodeInv && iv.nama === 'budi' && iv.penjual && iv.jumlah > 0);
  cek('invoice admin', (await inv(kodeInv, a)).s === 200);
  cek('invoice orang lain ditolak', (await inv(kodeInv, m)).s === 404 && (await inv(kodeInv, '')).s === 401);
  snapMati = true;
  const pm = (await minta('POST', '/bayar/pesan', { paket: 'pro-12', setuju: true }, u)).d;
  cek('Midtrans menolak: pesanan beralih ke manual', pm.gerbang === 'manual' && pm.status === 'menunggu' && (await minta('GET', '/bayar/saya', undefined, u)).d.instruksi);
  cek('Midtrans menolak: admin melihat galat', (await minta('POST', '/bayar/pesan', { paket: 'pro-12', setuju: true }, a)).s === 502);
  snapMati = false;
  await ujiSandbox();
  cek('cadangan hanya admin', (await minta('GET', '/admin/cadangan', undefined, u)).s === 403 && (await minta('GET', '/admin/cadangan', undefined, a)).s === 200);
  let k = 0; for (let i = 0; i < 9; i++) if ((await minta('PUT', '/akun/email', { email: 'b@contoh.id', sandi: 'salah' }, u)).s === 429) k++;
  cek('tebak sandi dibatasi', k > 0);
  const cad = path.join(dir, 'cadangan', fs.readdirSync(path.join(dir, 'cadangan')).filter((f) => f.endsWith('.db')).at(-1)!);
  const rUnduh = await fetch(S + '/api/admin/cadangan', { headers: { cookie: a, 'x-real-ip': '10.0.0.2' } }), unduh = Buffer.from(await rUnduh.arrayBuffer());
  if (rUnduh.status !== 200) console.error('unduh cadangan:', rUnduh.status, unduh.toString().slice(0, 120));
  const berkas = path.join(dir, 'pulih.db'); fs.writeFileSync(berkas, gunzipSync(gzipSync(unduh)));
  const dp = new DatabaseSync(berkas, { readOnly: true });
  cek('cadangan utuh dan berisi akun', (dp.prepare('PRAGMA integrity_check').get() as any).integrity_check === 'ok' && (dp.prepare("SELECT COUNT(*) n FROM pengguna WHERE username = 'budi'").get() as any).n === 1 && (dp.prepare('SELECT COUNT(*) n FROM sertifikat').get() as any).n >= 1);
  dp.close(); cek('salinan harian ada', fs.statSync(cad).size > 0);
} finally { srv.kill(); palsu.close(); fs.rmSync(dir, { recursive: true, force: true }); }
console.log(gagal ? `${gagal} dari ${n} uji gagal` : `${n} uji lulus`);
process.exit(gagal ? 1 : 0);
