/** Isi belajar (soal, tes, materi, solusi) dikirim per bagian setelah hak akses diperiksa. Bundle web hanya memuat judul. */
import { Hono, type Context } from 'hono';
import type { Env } from '../auth.ts';
import { pastikanTingkat } from '../langganan.ts';
import { GagalError } from '../util.ts';
import { JUDUL_EN, denganEnglish } from '../terjemah.ts';
import { PER_ID, SOAL_PENEMPATAN } from '../../shared/kurikulum/index.ts';
import { MODUL_PER_ID } from '../../shared/modul/index.ts';
import { PELAJARAN } from '../../shared/akademi/index.ts';
import { butuhModul, butuhPelajaran, butuhSoal, type Tingkat } from '../../shared/paket.ts';

export const isi = new Hono<Env>();
const jaga = (c: Context<Env>, butuh: Tingkat) => pastikanTingkat(c.get('pengguna'), butuh);

isi.get('/isi/soal/:id', (c) => {
  const s = PER_ID.get(c.req.param('id'));
  if (!s) throw new GagalError('Soal tidak ditemukan.', 404);
  jaga(c, butuhSoal(s));
  // SQL dan SPARQL dinilai dengan membandingkan hasil kueri referensi di browser, jadi ref-nya harus ikut
  return c.json({ ...s, ...(s.lang === 'sql' || s.lang === 'sparql' ? {} : { ref: '' }), ...denganEnglish(s) });
});
isi.get('/isi/soal/:id/solusi', (c) => {
  const s = PER_ID.get(c.req.param('id'));
  if (!s) throw new GagalError('Soal tidak ditemukan.', 404);
  jaga(c, butuhSoal(s));
  return c.json({ ref: s.ref });
});
isi.get('/isi/pelajaran/:id', (c) => {
  const p = PELAJARAN.get(c.req.param('id'))?.pelajaran;
  if (!p) throw new GagalError('Pelajaran tidak ditemukan.', 404);
  jaga(c, butuhPelajaran(p.id));
  return c.json({ langkah: p.langkah });
});
isi.get('/isi/ujian/:id', (c) => {
  const id = c.req.param('id');
  const m = MODUL_PER_ID.get(id);
  if (!m) throw new GagalError('Ujian tidak ditemukan.', 404);
  jaga(c, butuhModul(id));
  return c.json({ isi: m.ujian ?? [], ...denganEnglish(m.ujian ?? []) });
});
isi.get('/isi/judul-en', (c) => c.json(JUDUL_EN));
isi.get('/isi/penempatan', (c) => c.json(SOAL_PENEMPATAN));
