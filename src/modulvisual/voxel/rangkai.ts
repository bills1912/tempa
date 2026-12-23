/** Rangkaian aktor yang dipakai beberapa visual sekaligus: jalur stasiun, kotak confusion matrix, papan sebar. */
import type { Aktor, V3 } from './mesin';
import { papanKartu } from './susun';
import { NADA, barisTabel, lukis, papanGambar, stasiun, tinggiKartu, tugu, ubin, titik, nilai, type Lukis } from './benda';
import { ban } from './model';

export type Mon = { p?: V3; k?: number };
export const MON: Mon = { p: [56, 11, -15], k: 0.6 };

export function jalurStasiun(st: { nama: string; sub?: string }[], di: number, bocor = false, muatan = 'X'): Aktor[] {
  const L = Math.min(23, Math.floor(88 / st.length) - 1), x = (k: number) => -50 + k * (L + 1.5);
  return [
    ...st.map((q, k): Aktor => { const s = k < di ? 'selesai' : k === di ? (bocor ? 'bocor' : 'aktif') : 'diam'; return { id: `s${k}`, rupa: `${q.nama}-${q.sub}-${s}`, buat: () => stasiun(q.nama, q.sub ?? '', s, L), p: [x(k), 0, -3], masuk: 'jatuh', tunda: k * 0.1 }; }),
    { id: 'ban', buat: () => ban(92), p: [-16, 0, 15], k: 0.95, masuk: 'diam', data: { kerja: [0, 1.4] } },
    { id: 'muatan', rupa: muatan, buat: () => nilai(muatan, 'khusus', { t: 8, huruf: 5 }), p: [x(Math.min(st.length - 1, Math.max(0, di))) * 0.91, 5, 15], k: 0.7, masuk: 'jatuh' },
  ];
}

/** Empat kotak: TN FP / FN TP, dengan `tampil` jumlah kotak yang sudah terbuka (urut TP, FN, FP, TN). */
export function kotakMatriks(c: { tp: number; fp: number; fn: number; tn: number }, tampil: number, sorot?: string, x0 = -46, y0 = 24, L = 25): Aktor[] {
  const isi: [string, number, number, number, number, number][] = [['TN', c.tn, NADA.langit, 0, 1, 4], ['FP', c.fp, NADA.jingga, 1, 1, 3], ['FN', c.fn, NADA.merah, 0, 0, 2], ['TP', c.tp, NADA.hijau, 1, 0, 1]];
  return isi.map(([id, v, w, kx, ky, urut]): Aktor => { const buka = tampil >= urut; return { id, rupa: `${buka}`, buat: () => ubin(buka ? `${id} ${v}` : '?', buka ? w : 0x9fb0dc, { l: L, t: 17, huruf: 6.4, d: 5 }), p: [x0 + kx * (L + 1.5), y0 - (1 - ky) * 18.5, id === sorot ? 7 : 2], k: id === sorot ? 1.06 : 1, masuk: 'jatuh', tunda: urut * 0.1 }; });
}

export type Sebar = { titik: { x: number; y: number; w: number }[]; pusat?: { x: number; y: number; w: number }[]; l?: number; t?: number; p?: V3; tali?: boolean };
/** Titik voxel di depan papan; koordinat 0..1. */
export function papanSebar(o: Sebar): Aktor[] {
  const l = o.l ?? 84, t = o.t ?? 44, p = o.p ?? [-18, 0, -4], X = (u: number) => p[0] - l / 2 + 3 + u * (l - 6), Y = (u: number) => p[1] + 9 + u * (t - 8);
  const kisi: Lukis = (g, w, h) => { g.strokeStyle = '#dfe5f5'; g.lineWidth = 2; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo((w * i) / 12, 0); g.lineTo((w * i) / 12, h); g.stroke(); } for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(0, (h * i) / 7); g.lineTo(w, (h * i) / 7); g.stroke(); } };
  return [
    { id: 'papan', buat: () => papanGambar(l, t), p, masuk: 'jatuh', data: { kunci: 'kisi', lukis: kisi } },
    ...o.titik.map((q, k): Aktor => ({ id: `t${k}`, rupa: `${q.w}`, buat: () => titik(q.w, 2), p: [X(q.x), Y(q.y) - 2, p[2] + 6], k: 0.8, masuk: 'jatuh', tunda: 0.3 + k * 0.015 })),
    ...(o.pusat ?? []).map((q, k): Aktor => ({ id: `pusat${k}`, buat: () => tugu(q.w, 11), p: [X(q.x), Y(q.y) - 3, p[2] + 11], masuk: 'jatuh', tunda: k * 0.2, h: 6 })),
  ];
}

export function tabel(id: string, kolom: string[], baris: { id: string; isi: string[]; warna?: number; redup?: boolean }[], lebar: number[], p: V3, o: { t?: number; sorot?: number } = {}): Aktor[] {
  const T = o.t ?? 6.4;
  return [
    { id: `${id}-k`, rupa: kolom.join(), buat: () => barisTabel(kolom, lebar, { kepala: true, t: T, sorot: o.sorot }), p, masuk: 'muncul' },
    ...baris.map((b, k): Aktor => ({ id: `${id}-${b.id}`, rupa: `${b.isi.join()}-${b.warna}-${b.redup}`, buat: () => barisTabel(b.isi, lebar, { t: T, warna: b.warna, redup: b.redup, sorot: o.sorot }), p: [p[0], p[1] - (k + 1) * (T + 0.5), p[2] + (b.warna ? 3 : 0)], masuk: 'jatuh', tunda: k * 0.06, h: 0 })),
  ];
}
export function potongBaris(t: string, n: number): string[] { const o: string[] = []; let b = ''; for (const k of t.split(' ')) { if (b && (b + ' ' + k).length > n) { o.push(b); b = k; } else b = b ? `${b} ${k}` : k; } if (b) o.push(b); return o; }
/** Pesan error compiler sebagai kartu merah; `p[1]` = tepi atas kartu. */
export function kartuError(e: { kode: string; teks: string } | undefined, p: V3, l = 56): Aktor[] { if (!e) return []; const o = { l, judul: `error[${e.kode}]`, warna: NADA.merah, huruf: 3.4, baris: potongBaris(e.teks, Math.floor(l / 2.15)) }; return [papanKartu('galat', [p[0], p[1] - tinggiKartu(o), p[2]], o, { masuk: 'jatuh', tunda: 0.3 })]; }
export { lukis };
