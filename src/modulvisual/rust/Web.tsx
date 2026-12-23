/** Visual voxel: perjalanan satu request HTTP lewat stasiun server Rust, dengan isi paket dan lengan match yang dicoba satu per satu. */
import { useMemo, useState } from 'react';
import { TombolPanggung } from '../Panggung';
import type { Aktor } from '../voxel/mesin';
import { NADA, nilai, stasiun } from '../voxel/benda';
import { ban } from '../voxel/model';
import { potongBaris } from '../voxel/rangkai';
import { papanKartu, susun, type Terjemah } from '../voxel/susun';
import { VisualVoxel, usePilih } from '../voxel/Voxel';
import { LENGAN, REQ, sk, type Req } from './isi/Web';

const NODE: [string, string, string][] = [['Browser', 'kirim', 'send'], ['TcpStream', 'baca byte', 'read bytes'], ['parse', 'baris 1', 'line 1'], ['match', 'routing', 'routing'], ['handler', 'serde_json', 'serde_json']];
const INGGRIS = (x: string) => x.replace(/\bkapal\b/g, 'ships').replace(/\bikan\b/g, 'fish');
function en(req: Req): Terjemah {
  const s = sk(req), [metode, path] = req.split(' '), seg = path!.split('/').filter(Boolean), L = s.langkah, cocok = L[L.length - 1]!.s.cocok!, status = L[L.length - 1]!.s.status!;
  const k = [`The browser sends \`${req}\`. On the wire, a request is just **text bytes**, with lines ending in \`\\r\\n\`.`, '`TcpStream` receives the raw bytes, and we read them into a buffer and then into a `String`.', `The first line is split with \`split_whitespace()\`: method \`${metode}\`, path \`${path}\`. The path is split at every \`/\` into the slice \`${JSON.stringify(seg)}\`.`];
  for (let i = 0; i <= cocok; i++) { const p = LENGAN[i]!.replace(' =>', ''); k.push(i < cocok ? `The pattern \`${p}\` doesn't match (a different method or number of segments).` : cocok === 3 ? 'No pattern matches, so the `_` arm catches it: **404 Not Found**.' : `The slice pattern \`${p}\` matches!${cocok === 1 ? ' The third segment is bound to the variable `id` = "7" right away.' : ''}`); }
  if (cocok !== 3) k.push(cocok === 2 ? 'The handler `create_ship` parses the JSON body with `serde_json::from_str::<NewShip>`, stores it in the shared state (`Arc<Mutex<Vec<Ship>>>`), then answers.' : 'The handler takes the ship data from the shared state, then `serde_json::to_string(&ship)` turns the struct into JSON, thanks to `#[derive(Serialize)]`.');
  k.push(`The response is put together: status line, the \`Content-Length\` header (the number of **bytes** in the body), an empty line, then the body. Back to the browser it goes: HTTP ${status}.`);
  return { web: { nama: INGGRIS(req), kata: k.map(INGGRIS) } };
}
export default function Web() {
  const p = usePilih(), [req, setReq] = useState<Req>('GET /api/kapal/7');
  const isi = useMemo(() => susun({
    rust: true, judul: ['Perjalanan satu request HTTP', 'The journey of one HTTP request'], daftar: [sk(req)], en: en(req),
    nama: { '&kapal': '&ship', kapal: 'ships', ikan: 'fish', KapalBaru: 'NewShip', tangani: 'handle', teks: 'text', baca_request: 'read_request', metode: 'method', baris_pertama: 'first_line', segmen: 'segments', daftar_kapal: 'list_ships', satu_kapal: 'one_ship', buat_kapal: 'create_ship', kirim: 'send', Kapal: 'Ship', nama: 'name', panjang: 'length', 'tidak ditemukan': 'not found' }, tema: { web: 'padang' },
    gambar: (s, { n, t }) => {
      const a: Aktor[] = [], x = (k: number) => -53 + k * 21.5, gagal = !!s.status && s.status >= 400;
      NODE.forEach((q, k) => { const st = k === s.di ? (gagal ? 'bocor' : 'aktif') : s.kembali || k < s.di ? 'selesai' : 'diam'; a.push({ id: `s${k}`, rupa: st, buat: () => stasiun(q[0], t(q[1], q[2]), st, 20), p: [x(k), 0, -4], k: 0.95, masuk: 'jatuh', tunda: k * 0.1 }); });
      a.push({ id: 'ban', buat: () => ban(102), p: [-10, 0, 14], k: 0.95, masuk: 'diam', data: { kerja: [0, 1.4] } }, { id: 'paket', rupa: `${s.kembali}`, buat: () => nilai(s.kembali ? String(s.status) : metodeDari(req), s.kembali ? (gagal ? 'merah' : 'str') : 'int', { t: 8, huruf: 4.6 }), p: [x(s.di) * 0.91, 5, 14], k: 0.75, masuk: 'jatuh', h: 4 });
      const baris = n(s.paket).replace(/[\r⏎]/g, '').replace('→ ', '→\u00a0').replace(/(Content-Length: )\d+([^]*\n)(.+)$/, (_, a, b, c) => a + new TextEncoder().encode(c).length + b + c).replace('#[derive(Serialize)]\n', '').split('\n').filter((b) => b.trim()).flatMap((b) => potongBaris(b, 34)).slice(0, 5);
      a.push(papanKartu('isi', [-35, 28, -8], { l: 56, judul: s.kembali ? 'response' : t('isi paket', 'inside the packet'), warna: s.kembali ? (gagal ? NADA.merah : NADA.hijau) : NADA.langit, huruf: 2.9, baris }, { masuk: 'diam' }));
      a.push(papanKartu('match', [23, 28, -8], { l: 54, judul: 'match', warna: NADA.ungu, huruf: 3.4, baris: LENGAN.map((l, k) => ({ t: n(l), latar: s.cocok === k ? '#bdf0d0' : s.lengan === k ? '#ffe48a' : undefined, cek: s.cocok === k ? true : undefined })) }, { masuk: 'diam' }));
      return { aktor: a, kam: { x: 0, y: 27, j: 144 }, bara: [58, 0, 8, -0.5], cek: undefined };
    },
  }), [req]);
  return <VisualVoxel isi={isi} py={false} kunci={req} kontrol={<div className="flex flex-wrap items-center gap-2 text-xs"><span className="font-bold text-stone-400">request:</span>{REQ.map((r) => <TombolPanggung key={r} aktif={r === req} onClick={() => setReq(r)}><span translate="no">{p(r, INGGRIS(r))}</span></TombolPanggung>)}</div>} />;
}
const metodeDari = (r: string) => r.split(' ')[0]!;
