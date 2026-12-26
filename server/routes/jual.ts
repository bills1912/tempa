/** Penjualan: info publik, daftar tunggu, Bongkar Kode AI, pesanan pengguna, webhook Midtrans, dan pengelolaan admin. */
import { Hono } from 'hono';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ambilPengaturan, catatKejadian, db } from '../db.ts';
import { wajibAdmin, type Env } from '../auth.ts';
import { buatPembatas, cekEmail, cekTurnstile } from '../keamanan.ts';
import { GagalError, bacaJson, ipKlien, teks } from '../util.ts';
import { batalkan, cariPesanan, infoJual, instruksiBayar, lunaskan, refundkan, simpanJual, tambahMasa, tingkat, type Pesanan } from '../langganan.ts';
import { GERBANG, bisaMidtrans, buatHalamanBayar, midtransAktif, midtransProduksi, segarkanPesanan, snapWeb, tandaSah, tokenSnap } from '../midtrans.ts';
import { aturAktif, buatKode, daftarKode, periksaKode, ringkasKode, tukarKode } from '../kode.ts';
import { emailAktif, kirimEmail } from '../email.ts';
import { infoCadangan, salinDatabase, statusLuar } from '../cadangan.ts';
import { DAFTAR_PAKET, PAKET, namaPaket, paketAktif, paketSah, potonganDiskon, rupiah, varianPesanan, type InvoicePesanan, type KodePaket, type ModeJual } from '../../shared/paket.ts';
import { KUNCI_BONGKAR, SOAL_BONGKAR, bongkarBenar } from '../data/bongkar.ts';

const BANYAK = 'Terlalu banyak permintaan. Coba lagi nanti.';
export const publik = new Hono<Env>();

/* ---------- Publik ---------- */
const tungguPerIp = buatPembatas(8, 60 * 60e3), bongkarPerIp = buatPembatas(300, 60 * 60e3);
publik.post('/publik/tunggu', async (c) => {
  const b = await bacaJson(c);
  const ip = ipKlien(c);
  if (tungguPerIp.penuh(ip)) throw new GagalError(BANYAK, 429);
  tungguPerIp.tambah(ip);
  const email = cekEmail(b.email);
  if (b.setuju !== true) throw new GagalError('Centang persetujuan dulu supaya kami boleh menyimpan emailmu.');
  if (!(await cekTurnstile(b.turnstile, ip, 'tunggu'))) throw new GagalError('Verifikasi keamanan gagal. Muat ulang halaman lalu coba lagi.', 403);
  db.prepare('INSERT INTO daftar_tunggu (email, asal, dibuat) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING').run(email, teks(b.asal, 30) || null, Date.now());
  catatKejadian('tunggu');
  return c.json({ ok: true });
});
publik.get('/publik/bongkar', (c) => c.json(SOAL_BONGKAR));
publik.post('/publik/bongkar/:id', async (c) => {
  const ip = ipKlien(c);
  if (bongkarPerIp.penuh(ip)) throw new GagalError(BANYAK, 429);
  bongkarPerIp.tambah(ip);
  const id = c.req.param('id');
  const k = KUNCI_BONGKAR[id];
  if (!k || !SOAL_BONGKAR.some((s) => s.id === id)) throw new GagalError('Soal tidak ditemukan.', 404);
  const benar = bongkarBenar(id, (await bacaJson(c)).baris);
  catatKejadian(`bongkar:${id}:${benar ? 'benar' : 'salah'}`);
  return c.json({ benar, ...k });
});

/* ---------- Corong penjualan: hanya hitungan per hari, tanpa identitas ---------- */
const JEJAK = new Set(['depan', 'paket', 'terkunci', 'langganan']), jejakPerIp = buatPembatas(60, 60 * 60e3);
publik.post('/publik/jejak', async (c) => {
  const { nama } = await bacaJson(c), ip = ipKlien(c);
  if (typeof nama === 'string' && JEJAK.has(nama) && !jejakPerIp.penuh(ip)) { jejakPerIp.tambah(ip); catatKejadian(`corong:${nama}`); }
  return c.json({ ok: true });
});

/* ---------- Webhook Midtrans ---------- */
// Isi kabar tidak pernah dipercaya: untuk pesanan yang dikenal, statusnya ditanyakan langsung ke Midtrans.
// Jadi kabar yang tanda tangannya tidak cocok hanya memicu pemeriksaan, dengan batas per pesanan.
const kabarPerPesanan = buatPembatas(20, 10 * 60e3);
publik.post('/bayar/midtrans', async (c) => {
  const b = await bacaJson(c), kode = teks(b.order_id, 60);
  if (!tandaSah(b)) {
    if (!cariPesanan(kode)) return c.json({ pesan: 'Tanda tangan tidak valid.' }, 403);
    if (kabarPerPesanan.penuh(kode)) return c.json({ pesan: BANYAK }, 429);
    kabarPerPesanan.tambah(kode);
  }
  const { berubah } = await segarkanPesanan(kode);
  if (berubah) kabari(kode);
  return c.json({ ok: true });
});
function kabari(kode: string) {
  const p = cariPesanan(kode);
  if (!p?.pengguna_id || p.status !== 'lunas') return;
  const u = db.prepare('SELECT nama, email, langganan_sampai, reguler_sampai FROM pengguna WHERE id = ?').get(p.pengguna_id) as { nama: string; email: string | null; langganan_sampai: number | null; reguler_sampai: number | null } | undefined;
  if (u?.email) void kirimEmail(u.email, `Pembayaran Tempa ${p.kode} diterima`, `Halo ${u.nama},\n\nPembayaran ${rupiah(p.jumlah)} untuk Tempa ${namaPaket(p.paket)[0]} sudah diterima.\nNomor pesanan: ${p.kode}\nAktif sampai: ${new Date((varianPesanan(p.paket) === 'pro' ? u.langganan_sampai : u.reguler_sampai) ?? 0).toLocaleDateString('id-ID', { dateStyle: 'long' })}\n\nLangganan tidak diperpanjang otomatis.\nInvoice: {alamat}/invoice/${p.kode}`);
}

/* ---------- Pengguna ---------- */
export const bayar = new Hono<Env>();
const pesanPerAkun = buatPembatas(10, 60 * 60e3);
const bisaBayar = (p: Pesanan) => p.status === 'menunggu' && p.gerbang === GERBANG;
const rapikan = (p: Pesanan) => ({ kode: p.kode, paket: p.paket, jumlah: p.jumlah, status: p.status, gerbang: p.gerbang, tautan: bisaBayar(p) ? p.tautan : null, token: bisaBayar(p) ? tokenSnap(p.tautan) : null, dibuat: p.dibuat, dibayar: p.dibayar, kodeDiskon: p.kode_diskon });
const HARI = 864e5;
bayar.get('/bayar/saya', (c) => {
  const p = c.get('pengguna');
  const rows = db.prepare('SELECT * FROM pesanan WHERE pengguna_id = ? ORDER BY id DESC LIMIT 20').all(p.id) as Pesanan[];
  return c.json({ ...infoJual(), tingkat: tingkat(p), aktif: paketAktif(p), nanti: paketAktif(p)?.varian === 'pro' && (p.reguler_sampai ?? 0) > p.langganan_sampai! ? p.reguler_sampai : null, otomatis: bisaMidtrans(p.peran), snap: bisaMidtrans(p.peran) ? snapWeb() : null, uji: bisaMidtrans(p.peran) && !midtransProduksi(), instruksi: rows.some((x) => x.status === 'menunggu' && x.gerbang === 'manual') ? instruksiBayar() : '', pesanan: rows.map(rapikan) });
});
const kodePerAkun = buatPembatas(15, 60 * 60e3);
const batasiKode = (id: number) => { const k = String(id); if (kodePerAkun.penuh(k)) throw new GagalError(BANYAK, 429); kodePerAkun.tambah(k); };
bayar.post('/bayar/kode', async (c) => {
  const p = c.get('pengguna'); batasiKode(p.id);
  return c.json(ringkasKode(periksaKode((await bacaJson(c)).kode, p.id)));
});
bayar.post('/bayar/kode/tukar', async (c) => {
  const p = c.get('pengguna');
  if (p.lewat) throw new GagalError('Sesi Master Admin tidak bisa menukar kode.', 403);
  batasiKode(p.id);
  const h = tukarKode((await bacaJson(c)).kode, p.id);
  catatKejadian('kode-akses');
  return c.json(h);
});
bayar.post('/bayar/pesan', async (c) => {
  const p = c.get('pengguna');
  if (p.lewat) throw new GagalError('Sesi Master Admin tidak bisa membuat pesanan.', 403);
  const { paket, setuju, lewat, kode: kodeDiskon } = await bacaJson(c);
  const info = infoJual();
  if (info.mode !== 'buka') throw new GagalError('Penjualan belum dibuka.', 403);
  if (!paketSah(paket)) throw new GagalError('Paket tidak dikenal.');
  if (setuju !== true) throw new GagalError('Setujui syarat layanan dan kebijakan refund dulu.');
  if (pesanPerAkun.penuh(String(p.id))) throw new GagalError(BANYAK, 429);
  const diskon = kodeDiskon ? periksaKode(kodeDiskon, p.id) : null;
  if (diskon && diskon.jenis !== 'diskon') throw new GagalError('Ini kode akses. Tukarkan di bagian Punya kode.');
  let gerbang = lewat !== 'wa' && bisaMidtrans(p.peran) ? GERBANG : 'manual';
  const potongan = diskon ? potonganDiskon(info.harga[paket], diskon.nilai) : 0;
  const jumlah = info.harga[paket] - potongan;
  const lama = db.prepare("SELECT * FROM pesanan WHERE pengguna_id = ? AND paket = ? AND jumlah = ? AND gerbang = ? AND kode_diskon IS ? AND status = 'menunggu' AND dibuat > ? ORDER BY id DESC LIMIT 1").get(p.id, paket, jumlah, gerbang, diskon?.kode ?? null, Date.now() - HARI) as Pesanan | undefined;
  if (lama) return c.json(rapikan(lama));
  pesanPerAkun.tambah(String(p.id));
  const kode = `TMP-${new Date().toISOString().slice(2, 10).replaceAll('-', '')}-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
  let tautan: string | null = null;
  if (gerbang !== 'manual') {
    try { tautan = await buatHalamanBayar({ kode, jumlah }, namaPaket(paket)[0], p); }
    catch (e) {
      console.error('[bayar]', (e as Error).message);
      if (p.peran === 'admin') throw new GagalError(`Pembayaran belum bisa dibuka. ${(e as Error).message}.`, 502);
      gerbang = 'manual';
    }
  }
  db.prepare('INSERT INTO pesanan (kode, pengguna_id, username, paket, hari, jumlah, gerbang, tautan, dibuat, kode_diskon, potongan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .run(kode, p.id, p.username, paket, PAKET[paket].hari, jumlah, gerbang, tautan, Date.now(), diskon?.kode ?? null, potongan);
  catatKejadian('pesan');
  return c.json(rapikan(cariPesanan(kode)!));
});
bayar.get('/bayar/pesanan/:kode/invoice', (c) => {
  const p = cariPesanan(c.req.param('kode')), saya = c.get('pengguna');
  if (!p || (p.pengguna_id !== saya.id && saya.peran !== 'admin')) throw new GagalError('Pesanan tidak ditemukan.', 404);
  const u = p.pengguna_id ? db.prepare('SELECT nama, username, email FROM pengguna WHERE id = ?').get(p.pengguna_id) as { nama: string; username: string; email: string | null } | undefined : undefined;
  const { penjual, kontak } = infoJual();
  const isi: InvoicePesanan = { potongan: p.potongan, kodeDiskon: p.kode_diskon, kode: p.kode, paket: p.paket, hari: p.hari, jumlah: p.jumlah, status: p.status, metode: p.metode, uji: p.gerbang === 'sandbox', dibuat: p.dibuat, dibayar: p.dibayar, nama: u?.nama ?? p.username, username: u?.username ?? p.username, email: u?.email ?? null, penjual, kontak };
  return c.json(isi);
});
bayar.post('/bayar/pesanan/:kode/periksa', async (c) => {
  const kode = c.req.param('kode');
  const p = cariPesanan(kode);
  if (!p || p.pengguna_id !== c.get('pengguna').id) throw new GagalError('Pesanan tidak ditemukan.', 404);
  const k = `cek:${p.pengguna_id}`;
  if (pesanPerAkun.penuh(k)) throw new GagalError(BANYAK, 429);
  pesanPerAkun.tambah(k);
  if (p.status === 'menunggu') { try { const { berubah } = await segarkanPesanan(kode); if (berubah) kabari(kode); } catch (e) { console.error('[bayar]', (e as Error).message); } }
  return c.json(rapikan(cariPesanan(kode)!));
});

/* ---------- Admin ---------- */
export const adminJual = new Hono<Env>();
adminJual.use('/admin/*', wajibAdmin);
const syarat = () => {
  const i = infoJual();
  return [
    { kunci: 'kontak', beres: Boolean(i.kontak), wajib: true },
    { kunci: 'penjual', beres: Boolean(i.penjual), wajib: true },
    { kunci: 'bayar', beres: (midtransAktif() && midtransProduksi()) || Boolean(instruksiBayar()), wajib: true },
    { kunci: 'daftar', beres: ambilPengaturan().mode_pendaftaran !== 'undangan', wajib: true },
    { kunci: 'email', beres: emailAktif(), wajib: false },
    { kunci: 'produksi', beres: midtransAktif() && midtransProduksi(), wajib: false },
    { kunci: 'cadangan', beres: statusLuar().beres, wajib: false },
  ];
};
const jumlahKejadian = (nama: string) => (db.prepare("SELECT COALESCE(SUM(jumlah), 0) n FROM kejadian WHERE nama = ? AND hari >= date('now','localtime','-30 days')").get(nama) as { n: number }).n;
const corong = () => {
  const sejak = Date.now() - 30 * HARI, hitung = (sql: string, ...x: (string | number)[]) => (db.prepare(sql).get(...x) as { n: number }).n;
  const nyata = "gerbang <> 'sandbox' AND dibuat >= ?";
  return {
    depan: jumlahKejadian('corong:depan'), paket: jumlahKejadian('corong:paket'), terkunci: jumlahKejadian('corong:terkunci'), langganan: jumlahKejadian('corong:langganan'),
    pesan: hitung(`SELECT COUNT(DISTINCT pengguna_id) n FROM pesanan WHERE ${nyata}`, sejak), lunas: hitung(`SELECT COUNT(DISTINCT pengguna_id) n FROM pesanan WHERE ${nyata} AND status = 'lunas'`, sejak),
    pendapatan: hitung("SELECT COALESCE(SUM(jumlah), 0) n FROM pesanan WHERE gerbang <> 'sandbox' AND status = 'lunas' AND dibayar >= ?", sejak),
  };
};
adminJual.get('/admin/kode', (c) => c.json(daftarKode()));
adminJual.post('/admin/kode', async (c) => c.json({ kode: buatKode(await bacaJson(c)) }));
adminJual.put('/admin/kode/:kode', async (c) => {
  if (!aturAktif(c.req.param('kode'), (await bacaJson(c)).aktif === true)) throw new GagalError('Kode tidak ditemukan.', 404);
  return c.json({ ok: true });
});
adminJual.get('/admin/penjualan', (c) => c.json({
  corong: corong(),
  ...infoJual(), instruksi: instruksiBayar(), syarat: syarat(), cadangan: infoCadangan(), luar: statusLuar(),
  pesanan: db.prepare('SELECT kode, username, paket, jumlah, status, gerbang, metode, dibuat, dibayar, oleh FROM pesanan ORDER BY id DESC LIMIT 100').all(),
  tunggu: db.prepare('SELECT id, email, asal, dibuat FROM daftar_tunggu ORDER BY id DESC LIMIT 500').all(),
  kejadian: db.prepare("SELECT nama, SUM(jumlah) jumlah FROM kejadian WHERE hari >= date('now','localtime','-30 days') AND nama NOT LIKE 'corong:%' GROUP BY nama ORDER BY nama").all(),
}));
export function aturPenjualan(b: Record<string, unknown>) {
  const harga = (v: unknown) => { if (v === undefined) return undefined; const n = Number(v); if (!Number.isInteger(n) || n < 10000 || n > 50e6) throw new GagalError('Harga harus bilangan bulat Rp10.000 sampai Rp50.000.000.'); return n; };
  const isi = (v: unknown, n: number) => (typeof v === 'string' ? teks(v, n) : undefined);
  const mode = b.mode as ModeJual | undefined;
  if (mode !== undefined && !['tutup', 'tunggu', 'buka'].includes(mode)) throw new GagalError('Mode penjualan tidak valid.');
  const hargaBaru = (b.harga && typeof b.harga === 'object' ? b.harga : {}) as Record<string, unknown>;
  simpanJual({ harga: Object.fromEntries(DAFTAR_PAKET.map((k) => [k, harga(hargaBaru[k])])), kontak: isi(b.kontak, 160), penjual: isi(b.penjual, 120), instruksi: isi(b.instruksi, 1500) });
  if (mode === 'buka' && syarat().some((s) => s.wajib && !s.beres)) throw new GagalError('Belum bisa dibuka: lengkapi dulu semua syarat wajib.');
  if (mode === undefined && infoJual().mode === 'buka' && syarat().some((s) => s.wajib && !s.beres)) simpanJual({ mode: 'tunggu' });
  simpanJual({ mode });
}
adminJual.put('/admin/penjualan', async (c) => { aturPenjualan(await bacaJson(c)); return c.json({ ok: true }); });
adminJual.post('/admin/pesanan/:kode/:aksi', async (c) => {
  const { kode, aksi } = c.req.param();
  const oleh = c.get('pengguna').username;
  const beres = aksi === 'lunas' ? lunaskan(kode, 'manual', oleh) : aksi === 'batal' ? batalkan(kode, oleh) : aksi === 'refund' ? refundkan(kode, oleh) : null;
  if (beres === null) throw new GagalError('Aksi tidak dikenal.', 404);
  if (!beres) throw new GagalError('Status pesanan sudah berubah. Muat ulang halaman.', 409);
  if (aksi === 'lunas') kabari(kode);
  return c.json({ ok: true });
});
adminJual.post('/admin/akses/:id', async (c) => {
  const { hari, varian } = await bacaJson(c);
  const n = Number(hari);
  if (!Number.isInteger(n) || n < 1 || n > 1100) throw new GagalError('Jumlah hari 1 sampai 1.100.');
  const sampai = tambahMasa(Number(c.req.param('id')), n, varian === 'reguler' ? 'reguler' : 'pro');
  if (!sampai) throw new GagalError('Pengguna tidak ditemukan.', 404);
  return c.json({ sampai });
});
adminJual.delete('/admin/tunggu/:id', (c) => { db.prepare('DELETE FROM daftar_tunggu WHERE id = ?').run(Number(c.req.param('id'))); return c.json({ ok: true }); });
adminJual.get('/admin/cadangan', (c) => {
  const f = path.join(os.tmpdir(), `tempa-${crypto.randomUUID()}.db`);
  salinDatabase(f);
  const isi = fs.readFileSync(f);
  fs.rmSync(f, { force: true });
  c.header('Content-Disposition', `attachment; filename="tempa-cadangan-${new Date().toISOString().slice(0, 10)}.db"`);
  c.header('Content-Type', 'application/octet-stream');
  return c.body(isi);
});
