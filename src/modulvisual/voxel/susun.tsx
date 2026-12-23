/** Menyusun visual voxel dari data langkah lama: teks dan kode tetap, adegan dibuat oleh `gambar`.
 * `en` berisi terjemahan kalimat per skenario (urut langkah), `nama` memetakan nama dan kalimat di dalam kode. */
import type { Langkah, Skenario } from '../Panggung';
import type { Aktor, Adegan, V3 } from './mesin';
import type { Tema } from './dunia';
import { VisualVoxel, duaBahasa, type S } from './Voxel';
import { layar } from './model';
import { NADA, batang, kartu, type IsiKartu } from './benda';

export type Alih = (teks: string) => string;
export type Konteks<T> = { n: Alih; t: (id: string, en: string) => string; en: boolean; sk: string; i: number; l: Langkah<T>; lalu?: T };
/** `mon` menggeser monitor bila gambar melebar; y di atas 0 memberinya tiang. */
export type Hasil = Partial<Omit<S, 'aktor'>> & { aktor: Aktor[]; mon?: { p?: V3; k?: number } };
export type Terjemah = Record<string, { nama: string; kata: string[] }>;

export function pengalih(peta: Record<string, string>): Alih {
  const kunci = Object.keys(peta).sort((a, b) => b.length - a.length);
  if (!kunci.length) return (x) => x;
  const pola = new RegExp(`(?<![A-Za-z0-9_])(?:${kunci.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![A-Za-z0-9_])`, 'g');
  return (x) => x.replace(pola, (m) => peta[m]!);
}
export const papanKartu = (id: string, p: V3, o: IsiKartu, lain: Partial<Aktor> = {}): Aktor => ({ id, rupa: id + JSON.stringify(o), buat: () => kartu(o), p, ...lain });

export function susun<T extends object>(o: {
  /** Rust: pemandu Bara dan monitor `cargo run`. */ rust?: boolean;
  judul: [string, string]; daftar: Skenario<T>[]; en: Terjemah; nama: Record<string, string>; /** Pengganti `nama` untuk satu skenario. */ khusus?: Record<string, Record<string, string>>; tema: Record<string, Tema | Tema[]>;
  gambar: (s: T, c: Konteks<T>) => Hasil; layar?: { l?: number; p?: V3; k?: number; perintah?: string };
}) {
  const LY = { ...(o.rust ? { perintah: 'cargo run' } : {}), ...o.layar };
  return duaBahasa((t) => {
    const en = t(0, 1) === 1;
    return { judul: t(o.judul[0], o.judul[1]), skenario: o.daftar.map((sk): Skenario<S> => {
      const n: Alih = en ? pengalih({ ...o.nama, ...o.khusus?.[sk.id] }) : (x) => x, tr = o.en[sk.id], tm = o.tema[sk.id] ?? 'padang';
      if (import.meta.env.DEV && tr?.kata.length !== sk.langkah.length) console.error(`terjemahan ${o.judul[1]}/${sk.id}: ${tr?.kata.length} dari ${sk.langkah.length} langkah`);
      return { id: sk.id, nama: en ? tr?.nama ?? sk.nama : sk.nama, kode: n(sk.kode), langkah: sk.langkah.map((l, i): Langkah<S> => {
        const tema = Array.isArray(tm) ? tm[Math.min(tm.length - 1, Math.floor((i / sk.langkah.length) * tm.length))]! : tm;
        const { mon, geser, ...h0 } = o.gambar(l.s, { n, t, en, sk: sk.id, i, l, lalu: sk.langkah[i - 1]?.s }), cek = l.siapa === 'cek', h = geser ? { ...h0, ...geser.buat(geser.awal) } : h0, mp = mon?.p ?? LY.p ?? [49, 0, -14] as V3;
        const ls = l.s as { out?: string[]; keluar?: unknown }, out = ls.out ?? (Array.isArray(ls.keluar) && ls.keluar.length ? (ls.keluar as string[]) : undefined), monitor: Aktor[] = out ? [{ id: 'layar', rupa: 'layar', buat: () => layar(LY.l ?? 46, 30, LY.perintah), p: mp, k: mon?.k ?? LY.k ?? 0.74, r: -0.16, masuk: 'diam', data: { baris: out.map(n), tunda: 0.7 } }, ...(mp[1] > 0 ? [{ id: 'tiang', buat: () => batang({ w: 5, d: 5, warna: NADA.abuTua, maks: mp[1] + 2 }), p: [mp[0], 0, mp[2]] as V3, masuk: 'diam' as const, data: { h: mp[1] } }] : [])] : [];
        const dasar: S = {
          tema, kam: { x: 0, y: 24, j: 140 }, ...(cek ? { cek: [52, 0, 14, -0.45] as [number, number, number, number] } : { [o.rust ? 'bara' : 'sisik']: [54, 0, 13, -0.5] as [number, number, number, number] }), ...h,
          aktor: [...h.aktor, ...monitor],
          geser: geser && { ...geser, buat: (v) => { const r = geser.buat(v); return r.aktor ? { ...r, aktor: [...r.aktor, ...monitor] } : r; } },
          efek: h.efek ?? (l.efek === 'sukses' ? [{ t: 0.8, p: [-10, 44, 8], jenis: 'pesta' }] : l.efek === 'percik' ? [{ t: 0.9, p: [-10, 26, 14] }] : []),
        };
        return { ...l, efek: undefined, kata: en ? tr?.kata[i] ?? l.kata : l.kata, s: dasar as unknown as S & Adegan };
      }) };
    }) };
  });
}
export const visual = (isi: ReturnType<typeof duaBahasa>, suara?: string, py = true) => function Visual({ skenario }: { skenario?: string }) { return <VisualVoxel isi={isi} suara={suara} awal={skenario} py={py} />; };
