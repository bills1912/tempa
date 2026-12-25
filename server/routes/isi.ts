/** Isi belajar (soal, tes, materi, solusi) dikirim per bagian setelah hak akses diperiksa. Bundle web hanya memuat judul. */
import { Hono, type Context } from 'hono';
import type { Env } from '../auth.ts';
import { aksesPenuh } from '../langganan.ts';
import { GagalError } from '../util.ts';
import { PER_ID, SOAL_PENEMPATAN, type Bahasa } from '../../shared/kurikulum/index.ts';
import { MODUL_PER_BAHASA, MODUL_PER_ID } from '../../shared/modul/index.ts';
import { PELAJARAN } from '../../shared/akademi/index.ts';
import { pelajaranGratis, soalGratis, ujianGratis } from '../../shared/paket.ts';

export const isi = new Hono<Env>();
const jaga = (c: Context<Env>, gratis: boolean) => {
  if (!gratis && !aksesPenuh(c.get('pengguna'))) throw new GagalError('Bagian ini termasuk paket Pro.', 402);
};

isi.get('/isi/soal/:id', (c) => {
  const s = PER_ID.get(c.req.param('id'));
  if (!s) throw new GagalError('Soal tidak ditemukan.', 404);
  jaga(c, soalGratis(s));
  // SQL dan SPARQL dinilai dengan membandingkan hasil kueri referensi di browser, jadi ref-nya harus ikut
  return c.json(s.lang === 'sql' || s.lang === 'sparql' ? s : { ...s, ref: '' });
});
isi.get('/isi/soal/:id/solusi', (c) => {
  const s = PER_ID.get(c.req.param('id'));
  if (!s) throw new GagalError('Soal tidak ditemukan.', 404);
  jaga(c, soalGratis(s));
  return c.json({ ref: s.ref });
});
isi.get('/isi/pelajaran/:id', (c) => {
  const p = PELAJARAN.get(c.req.param('id'))?.pelajaran;
  if (!p) throw new GagalError('Pelajaran tidak ditemukan.', 404);
  jaga(c, pelajaranGratis(p.id));
  return c.json({ langkah: p.langkah });
});
isi.get('/isi/ujian/:id', (c) => {
  const id = c.req.param('id');
  if (id.startsWith('akhir-')) {
    jaga(c, false);
    return c.json(MODUL_PER_BAHASA(id.slice(6) as Bahasa).flatMap((m) => m.ujian ?? []));
  }
  const m = MODUL_PER_ID.get(id);
  if (!m) throw new GagalError('Ujian tidak ditemukan.', 404);
  jaga(c, ujianGratis(id));
  return c.json(m.ujian ?? []);
});
isi.get('/isi/penempatan', (c) => c.json(SOAL_PENEMPATAN));
