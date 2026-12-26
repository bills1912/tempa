/** Bongkar Kode AI Pro, ujian akhir per bahasa yang dinilai di server, dan sertifikat yang bisa diperiksa siapa pun. */
import { Hono } from 'hono';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { catatKejadian, db } from '../db.ts';
import type { Env, Pengguna } from '../auth.ts';
import { aksesPenuh } from '../langganan.ts';
import { buatPembatas } from '../keamanan.ts';
import { GagalError, bacaJson, ipKlien } from '../util.ts';
import { KUNCI_BONGKAR, SOAL_BONGKAR_PRO, bongkarBenar } from '../data/bongkar.ts';
import { UJIAN, UJIAN_BAHASA, type BahasaUjian, type Rincian, type SoalUjian, type StatusUjian, type Topik, type UjianBerjalan } from '../../shared/ujian.ts';
import { JUDUL_MODUL_EN, type SertifikatPublik, type SertifikatSaya } from '../../shared/sertifikat.ts';
import { MODUL_PER_ID } from '../../shared/modul/index.ts';
import { ujianGratis } from '../../shared/paket.ts';
import type { Progres } from '../../shared/progres.ts';

type Butir = { id: string; pola: string; topik: Topik; kode: string; data?: string; jawab: string };
type Baris = { id: number; bahasa: BahasaUjian; soal: string; jawaban: string; mulai: number; batas: number; selesai: number | null; skor: number | null; rincian: string | null };
const baca = (f: string) => JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../data', f), 'utf8')) as Butir[];
const BANK: Record<BahasaUjian, Butir[]> = { python: baca('ujian.json'), rust: baca('ujian-rust.json') };
const PER_ID = new Map(Object.values(BANK).flat().map((b) => [b.id, b])), PRO = new Map(SOAL_BONGKAR_PRO.map((s) => [s.id, s]));
const TENGGANG = 30_000;

export const ujian = new Hono<Env>();
export const ujianPublik = new Hono<Env>();
const jaga = (p: Pengguna) => { if (!aksesPenuh(p)) throw new GagalError('Bagian ini termasuk paket Pro.', 402); };

/* ---------- Bongkar Kode AI Pro ---------- */
ujian.get('/isi/bongkar', (c) => {
  const p = c.get('pengguna');
  jaga(p);
  const jawab = db.prepare('SELECT soal, baris, benar FROM bongkar_jawab WHERE pengguna_id = ?').all(p.id) as { soal: string; baris: number; benar: number }[];
  return c.json({ soal: SOAL_BONGKAR_PRO, jawab: Object.fromEntries(jawab.map((j) => [j.soal, { baris: j.baris, benar: Boolean(j.benar) }])) });
});
ujian.post('/isi/bongkar/:id', async (c) => {
  const p = c.get('pengguna'), id = c.req.param('id');
  jaga(p);
  if (!PRO.has(id)) throw new GagalError('Soal tidak ditemukan.', 404);
  const { baris } = await bacaJson(c);
  if (!Number.isInteger(baris) || (baris as number) < 0 || (baris as number) > 99) throw new GagalError('Jawaban tidak valid.');
  const benar = bongkarBenar(id, baris);
  const r = db.prepare('INSERT INTO bongkar_jawab (pengguna_id, soal, baris, benar, dibuat) VALUES (?, ?, ?, ?, ?) ON CONFLICT DO NOTHING').run(p.id, id, baris as number, Number(benar), Date.now());
  if (r.changes) catatKejadian(`bongkar:${id}:${benar ? 'benar' : 'salah'}`);
  return c.json({ benar, ...KUNCI_BONGKAR[id] });
});

/* ---------- Ujian ---------- */
function acak<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}
/** Satu varian per pola, topik terbagi rata, dan varian yang pernah keluar untuk orang ini dihindari. */
function susun(bahasa: BahasaUjian, pernah: Set<string>): string[] {
  const bank = BANK[bahasa], { bongkar } = UJIAN_BAHASA[bahasa], jumlah = UJIAN.total - bongkar;
  const topik = acak([...new Set(bank.map((b) => b.topik))]);
  const output = topik.flatMap((t, i) => {
    const n = Math.floor(jumlah / topik.length) + (i < jumlah % topik.length ? 1 : 0);
    return acak([...new Set(bank.filter((b) => b.topik === t).map((b) => b.pola))]).slice(0, n).map((pola) => {
      const v = acak(bank.filter((b) => b.pola === pola));
      return (v.find((b) => !pernah.has(b.id)) ?? v[0]!).id;
    });
  });
  const bk = acak([...PRO.keys()]).sort((a, b) => Number(pernah.has('b:' + a)) - Number(pernah.has('b:' + b)));
  return [...acak(output), ...bk.slice(0, bongkar).map((id) => 'b:' + id)];
}
const rapikan = (s: string) => s.trim().replace(/[‘’]/g, "'").replace(/[“”"]/g, "'").replace(/\s+/g, ' ').replace(/ ?([,:()[\]{}]) ?/g, '$1');
function cocok(id: string, j: unknown): boolean {
  if (j === null || j === undefined || j === '') return false;
  if (id.startsWith('b:')) return bongkarBenar(id.slice(2), j);
  return typeof j === 'string' && rapikan(j) === rapikan(PER_ID.get(id)!.jawab);
}
const tampil = (id: string): SoalUjian => {
  if (id.startsWith('b:')) return { jenis: 'bongkar', ...PRO.get(id.slice(2))! };
  const { topik, kode, data } = PER_ID.get(id)!;
  return { jenis: 'output', topik, kode, data };
};
type BarisSertifikat = { kode: string; jenis: 'ujian' | 'modul'; acuan: string; nama: string; skor: number; total: number; rincian: string; dibuat: number };
function lengkapi(r: BarisSertifikat): SertifikatPublik {
  const { acuan, ...x } = r, m = r.jenis === 'modul' ? MODUL_PER_ID.get(acuan) : undefined;
  const bahasa = (m?.bahasa ?? (acuan === 'rust' || acuan.startsWith('rs-') ? 'rust' : 'python')) as BahasaUjian;
  const judul = m?.judul.replaceAll('`', '') ?? (r.jenis === 'ujian' ? UJIAN_BAHASA[bahasa].nama : JUDUL_MODUL_EN[acuan] ?? acuan);
  return { ...x, bahasa, judul: [judul, r.jenis === 'modul' ? JUDUL_MODUL_EN[acuan] ?? judul : judul], menit: m?.pelajaran.reduce((n, c) => n + c.minutes, 0) ?? 0, rincian: JSON.parse(r.rincian) };
}
const KOLOM = 'SELECT kode, jenis, acuan, nama, skor, total, rincian, dibuat FROM sertifikat';
const sertifikatSaya = (id: number, jenis: string, acuan: string) => {
  const r = db.prepare(`${KOLOM} WHERE pengguna_id = ? AND jenis = ? AND acuan = ?`).get(id, jenis, acuan) as BarisSertifikat | undefined;
  return r ? lengkapi(r) : null;
};
const terbitkan = (p: Pick<Pengguna, 'id' | 'nama'>, jenis: 'ujian' | 'modul', acuan: string, skor: number, total: number, rincian: Rincian) =>
  db.prepare('INSERT INTO sertifikat (kode, pengguna_id, nama, skor, total, rincian, dibuat, jenis, acuan) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (pengguna_id, jenis, acuan) DO NOTHING').run(kodeBaru(), p.id, p.nama, skor, total, JSON.stringify(rincian), Date.now(), jenis, acuan);
const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const kodeBaru = () => 'TMP-' + Array.from({ length: 10 }, (_, i) => (i === 5 ? '-' : '') + HURUF[crypto.randomInt(HURUF.length)]).join('');

function nilai(p: Pick<Pengguna, 'id' | 'nama'>, u: Baris) {
  const soal = JSON.parse(u.soal) as string[], jawab = JSON.parse(u.jawaban) as unknown[], rincian: Rincian = {};
  let skor = 0;
  soal.forEach((id, i) => {
    const t: Topik = id.startsWith('b:') ? 'bongkar' : PER_ID.get(id)!.topik, r = (rincian[t] ??= [0, 0]);
    r[1]++;
    if (cocok(id, jawab[i])) { r[0]++; skor++; }
  });
  const r = db.prepare('UPDATE ujian SET selesai = ?, skor = ?, rincian = ? WHERE id = ? AND selesai IS NULL').run(Math.min(Date.now(), u.batas + TENGGANG), skor, JSON.stringify(rincian), u.id);
  if (!r.changes) return;
  const lulus = skor * 100 >= UJIAN.lulus * soal.length;
  catatKejadian(lulus ? 'ujian-lulus' : 'ujian-belum');
  if (lulus) terbitkan(p, 'ujian', u.bahasa, skor, soal.length, rincian);
}
/** Ujian yang waktunya habis dinilai saat pertama kali dilihat lagi. */
function terbuka(p: Pengguna, bahasa: BahasaUjian): Baris | null {
  const u = db.prepare('SELECT * FROM ujian WHERE pengguna_id = ? AND bahasa = ? AND selesai IS NULL ORDER BY id DESC LIMIT 1').get(p.id, bahasa) as Baris | undefined;
  if (!u) return null;
  if (Date.now() <= u.batas + TENGGANG) return u;
  nilai(p, u);
  return null;
}
function status(p: Pengguna, bahasa: BahasaUjian): StatusUjian {
  const u = terbuka(p, bahasa);
  const t = db.prepare('SELECT * FROM ujian WHERE pengguna_id = ? AND bahasa = ? AND selesai IS NOT NULL ORDER BY id DESC LIMIT 1').get(p.id, bahasa) as Baris | undefined;
  return {
    sertifikat: sertifikatSaya(p.id, 'ujian', bahasa), berjalan: u ? { id: u.id, batas: u.batas } : null,
    bolehLagi: t ? t.mulai + UJIAN.jedaJam * 3600e3 : 0,
    terakhir: t ? { skor: t.skor!, total: UJIAN.total, rincian: JSON.parse(t.rincian!), selesai: t.selesai! } : null,
  };
}
const kirim = (u: Baris): UjianBerjalan => ({ id: u.id, bahasa: u.bahasa, batas: u.batas, sekarang: Date.now(), soal: (JSON.parse(u.soal) as string[]).map(tampil), jawaban: JSON.parse(u.jawaban) });

const bahasaUjian = (x: string): BahasaUjian => { if (!Object.hasOwn(UJIAN_BAHASA, x)) throw new GagalError('Ujian tidak ditemukan.', 404); return x as BahasaUjian; };
ujian.get('/ujian/:bahasa', (c) => c.json(status(c.get('pengguna'), bahasaUjian(c.req.param('bahasa')))));
ujian.post('/ujian/:bahasa/mulai', (c) => {
  const p = c.get('pengguna'), bahasa = bahasaUjian(c.req.param('bahasa'));
  if (p.lewat) throw new GagalError('Ujian hanya bisa dikerjakan dari akunnya sendiri.', 403);
  const jalan = terbuka(p, bahasa);
  if (jalan) return c.json(kirim(jalan));
  jaga(p);
  const s = status(p, bahasa);
  if (s.sertifikat) throw new GagalError('Kamu sudah lulus ujian ini.', 409);
  if (s.bolehLagi > Date.now()) throw new GagalError('Ujian bisa diulang 24 jam setelah percobaan terakhir.', 429);
  const pernah = new Set((db.prepare('SELECT soal FROM ujian WHERE pengguna_id = ? AND bahasa = ?').all(p.id, bahasa) as { soal: string }[]).flatMap((x) => JSON.parse(x.soal) as string[]));
  const soal = susun(bahasa, pernah), kini = Date.now();
  const id = Number(db.prepare('INSERT INTO ujian (pengguna_id, bahasa, soal, jawaban, mulai, batas) VALUES (?, ?, ?, ?, ?, ?)').run(p.id, bahasa, JSON.stringify(soal), JSON.stringify(soal.map(() => null)), kini, kini + UJIAN.menit * 60e3).lastInsertRowid);
  catatKejadian('ujian-mulai');
  return c.json(kirim(db.prepare('SELECT * FROM ujian WHERE id = ?').get(id) as Baris));
});
const milik = (p: Pengguna, id: string) => {
  const x = db.prepare('SELECT bahasa FROM ujian WHERE id = ? AND pengguna_id = ?').get(Number(id), p.id) as { bahasa: BahasaUjian } | undefined;
  const u = x && terbuka(p, x.bahasa);
  if (!u || u.id !== Number(id)) throw new GagalError('Ujian ini sudah selesai atau waktunya habis.', 409);
  return u;
};
ujian.put('/ujian/:id/jawab', async (c) => {
  const u = milik(c.get('pengguna'), c.req.param('id'));
  const { nomor, jawab } = await bacaJson(c);
  const j = JSON.parse(u.jawaban) as unknown[];
  if (!Number.isInteger(nomor) || (nomor as number) < 0 || (nomor as number) >= j.length) throw new GagalError('Nomor soal tidak valid.');
  if (!(jawab === null || (typeof jawab === 'string' && jawab.length <= 200) || Number.isInteger(jawab))) throw new GagalError('Jawaban tidak valid.');
  j[nomor as number] = jawab;
  db.prepare('UPDATE ujian SET jawaban = ? WHERE id = ? AND selesai IS NULL').run(JSON.stringify(j), u.id);
  return c.json({ ok: true });
});
ujian.post('/ujian/:id/selesai', (c) => {
  const p = c.get('pengguna');
  const u = milik(p, c.req.param('id'));
  nilai(p, u);
  return c.json(status(p, u.bahasa));
});

/* ---------- Sertifikat modul: semua latihan lulus menurut progres yang tersimpan di server ---------- */
ujian.get('/sertifikat-saya', (c) => {
  const isi: SertifikatSaya = { daftar: db.prepare('SELECT kode, jenis, acuan, dibuat FROM sertifikat WHERE pengguna_id = ? ORDER BY dibuat').all(c.get('pengguna').id) as SertifikatSaya['daftar'] };
  return c.json(isi);
});
ujian.post('/sertifikat-saya/modul/:id', (c) => {
  const p = c.get('pengguna'), m = MODUL_PER_ID.get(c.req.param('id'));
  if (!m) throw new GagalError('Modul tidak ditemukan.', 404);
  if (p.lewat) throw new GagalError('Sertifikat hanya bisa diambil dari akunnya sendiri.', 403);
  const ada = sertifikatSaya(p.id, 'modul', m.id);
  if (ada) return c.json(ada);
  if (!ujianGratis(m.id)) jaga(p);
  const g = db.prepare('SELECT data FROM progres WHERE pengguna_id = ?').get(p.id) as { data: string } | undefined;
  const terbaik = g ? (JSON.parse(g.data) as Progres).terbaik : {}, total = m.pelajaran.length;
  const lulus = m.pelajaran.filter((x) => { const t = terbaik[x.id]; return t && t.n > 0 && t.p === t.n; }).length;
  if (lulus < total) throw new GagalError(`Latihan yang lulus baru ${lulus} dari ${total}. Kalau baru saja selesai, tunggu sampai progresmu tersimpan.`, 409);
  if (terbitkan(p, 'modul', m.id, total, total, {}).changes) catatKejadian(`sertifikat:${m.id}`);
  return c.json(sertifikatSaya(p.id, 'modul', m.id));
});

const cekPerIp = buatPembatas(60, 10 * 60e3);
ujianPublik.get('/publik/sertifikat/:kode', (c) => {
  const ip = ipKlien(c);
  if (cekPerIp.penuh(ip)) throw new GagalError('Terlalu banyak permintaan. Coba lagi nanti.', 429);
  cekPerIp.tambah(ip);
  const s = db.prepare(`${KOLOM} WHERE kode = ?`).get(c.req.param('kode').toUpperCase().slice(0, 20)) as BarisSertifikat | undefined;
  if (!s) throw new GagalError('Sertifikat dengan kode itu tidak ditemukan.', 404);
  return c.json(lengkapi(s));
});
