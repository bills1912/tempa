/** Cadangan harian database di DATA_DIR/cadangan (7 terakhir), lalu disalin ke Supabase Storage bila CADANGAN_URL dan CADANGAN_KUNCI diisi. Admin bisa mengunduh salinannya untuk disimpan di luar server. */
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { db, DATA_DIR } from './db.ts';

const FOLDER = path.join(DATA_DIR, 'cadangan');
const daftar = () => fs.readdirSync(FOLDER).filter((f) => /^tempa-\d{4}-\d{2}-\d{2}\.db$/.test(f)).sort();

export function salinDatabase(tujuan: string) {
  fs.rmSync(tujuan, { force: true });
  db.exec(`VACUUM INTO '${tujuan.replaceAll("'", "''")}'`);
}
export function cadangkan() {
  fs.mkdirSync(FOLDER, { recursive: true });
  const nama = `tempa-${new Date().toLocaleDateString('sv-SE')}.db`;
  if (daftar().includes(nama)) return;
  const sementara = path.join(FOLDER, 'sedang-dibuat.tmp');
  salinDatabase(sementara);
  fs.renameSync(sementara, path.join(FOLDER, nama));
  for (const f of daftar().slice(0, -7)) fs.rmSync(path.join(FOLDER, f), { force: true });
}
export const infoCadangan = () => { try { return daftar().reverse(); } catch { return []; } };

const URL_LUAR = (process.env.CADANGAN_URL ?? '').trim(), KUNCI_LUAR = (process.env.CADANGAN_KUNCI ?? '').trim();
const TANDA = path.join(FOLDER, 'terkirim.txt');
const terkirim = () => { try { return fs.readFileSync(TANDA, 'utf8').trim(); } catch { return ''; } };
export const statusLuar = () => ({ aktif: Boolean(URL_LUAR && KUNCI_LUAR), terakhir: terkirim() || null, beres: Boolean(URL_LUAR && KUNCI_LUAR && terkirim() && terkirim() >= new Date(Date.now() - 2 * 864e5).toLocaleDateString('sv-SE')) });
async function kirimKeluar() {
  const akhir = daftar().at(-1);
  if (!URL_LUAR || !KUNCI_LUAR || !akhir) return;
  const hari = akhir.slice(6, 16);
  if (terkirim() === hari) return;
  const r = await fetch(`${URL_LUAR}?nama=${akhir}.gz`, { method: 'POST', body: gzipSync(fs.readFileSync(path.join(FOLDER, akhir))), headers: { 'x-tempa-kunci': KUNCI_LUAR, 'Content-Type': 'application/gzip' }, signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`salinan luar HTTP ${r.status}`);
  fs.writeFileSync(TANDA, hari);
  console.log('[cadangan] tersalin ke luar server:', akhir);
}
export function jadwalkanCadangan() {
  const jalan = async () => { try { cadangkan(); await kirimKeluar(); } catch (e) { console.error('[cadangan] gagal:', (e as Error).message); } };
  void jalan();
  setInterval(() => void jalan(), 3600e3).unref();
}
