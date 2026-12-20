/**
 * Paket visual model unggahan (format "tempa-visual" v1, dibuat oleh public/unduh/tempa_visual.py).
 * Berkas hanya dibaca di browser: tidak ada kode yang dijalankan, semua nilai divalidasi & dibatasi ukurannya.
 */

export type PetaPaket = { nama: string; h: number; w: number; min: number; max: number; data: Float32Array };
export type TahapPaket = { id: string; judul: string; sub: string; modul: string; bentuk: unknown; teks: string; peta: PetaPaket[] };
export type KotakN = [number, number, number, number];
export type JejakPaket = {
  berkas: string; citra: string; w: number; h: number; tahap: TahapPaket[];
  dekoder: { lapis: number; kotak: KotakN[]; skor: number[] }[] | null;
  deteksi: { k: KotakN; skor: number; kelas: number }[];
  gt: { k: KotakN; kelas: number }[];
};
export type ModulPaket = { nama: string; kelas: string; param: number; param_sendiri: number; anak: string[]; masuk: unknown; keluar: unknown; urut: number | null; dari?: number | number[] };
export type KelasMetrik = { kelas: string; map: number; map50: number; map75: number; ar: number; kecil: number | null; sedang: number | null; besar: number | null; jumlah: number };
export type ContohPaket = { berkas: string; citra: string; w: number; h: number; f1: number; tp: number; fp: number; fn: number; gt: { k: KotakN; kelas: number }[]; pred: { k: KotakN; skor: number; kelas: number }[] };
export type EvaluasiPaket = {
  metrik: { map: number | null; map50: number | null; map75: number | null; kecil: number | null; sedang: number | null; besar: number | null; ar: number | null };
  per_kelas: KelasMetrik[];
  kurva_pr: { kelas: string; recall: number[]; presisi: number[] }[];
  kurva_f1: { conf: number[]; presisi: number[]; recall: number[]; f1: number[]; conf_terbaik: number; f1_terbaik: number; presisi_terbaik: number; recall_terbaik: number };
  konfusi: { label: string[]; nilai: number[][]; conf: number };
  hitung: { mae: number; mape: number; total_gt: number; total_pred: number; per_citra: { berkas: string; gt: number; pred: number }[] };
  contoh: ContohPaket[];
  jumlah_citra: number; jumlah_objek: number; maks_det: number;
  mode: string;
  banding: { mode: string; metrik: { map: number | null; map50: number | null; map75: number | null }; f1_terbaik: number; conf_terbaik: number; mae: number } | null;
};
export type Paket = {
  model: { jenis: 'yolo' | 'rfdetr'; nama: string; kelas: string[]; param: number; pustaka: string; imgsz: number | null };
  dibuat: string;
  arsitektur: ModulPaket[];
  jejak: JejakPaket[];
  evaluasi: EvaluasiPaket;
  riwayat: Record<string, number>[] | null;
  peringatan: string[];
};

const MAKS_BYTE = 60 * 1024 * 1024;
const angka = (v: unknown, cadangan = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : cadangan);
const angkaNull = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const teks = (v: unknown, maks = 300) => (typeof v === 'string' ? v.slice(0, maks) : '');
const daftar = <T,>(v: unknown, maks: number, f: (x: unknown) => T | null): T[] => (Array.isArray(v) ? v.slice(0, maks).map(f).filter((x): x is T => x !== null) : []);
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const citraAman = (v: unknown) => (typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length < 4_000_000 ? v : '');
const kotak = (v: unknown): KotakN | null => (Array.isArray(v) && v.length >= 4 && v.slice(0, 4).every((x) => typeof x === 'number' && Number.isFinite(x)) ? [v[0], v[1], v[2], v[3]] as KotakN : null);
const deret = (v: unknown, maks = 1000) => daftar(v, maks, (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null));

function dekodePeta(v: unknown): PetaPaket | null {
  const o = obj(v);
  const h = Math.floor(angka(o.h)), w = Math.floor(angka(o.w));
  if (h < 1 || w < 1 || h > 256 || w > 256 || typeof o.data !== 'string') return null;
  let biner: string;
  try { biner = atob(o.data); } catch { return null; }
  if (biner.length !== h * w) return null;
  const min = angka(o.min), max = angka(o.max, 1);
  const data = new Float32Array(h * w);
  for (let i = 0; i < h * w; i++) data[i] = min + (biner.charCodeAt(i) / 255) * (max - min);
  return { nama: teks(o.nama, 80), h, w, min, max, data };
}

export function bacaPaket(isi: string): Paket {
  if (isi.length > MAKS_BYTE) throw new Error('Berkas terlalu besar (maks 60 MB).');
  let js: unknown;
  try { js = JSON.parse(isi); } catch { throw new Error('Berkas bukan JSON yang valid.'); }
  const o = obj(js);
  if (o.format !== 'tempa-visual') throw new Error('Bukan paket Tempa Visual (field "format" harus "tempa-visual"). Buat paket dengan tempa_visual.py.');
  if (o.versi !== 1) throw new Error(`Versi paket ${String(o.versi)} belum didukung.`);
  const m = obj(o.model);
  const jenis = m.jenis === 'yolo' || m.jenis === 'rfdetr' ? m.jenis : null;
  if (!jenis) throw new Error('Jenis model harus "yolo" atau "rfdetr".');
  const ev = obj(o.evaluasi), met = obj(ev.metrik), f1 = obj(ev.kurva_f1), kf = obj(ev.konfusi), hit = obj(ev.hitung);
  const kelasArr = daftar(m.kelas, 500, (x) => (typeof x === 'string' ? x.slice(0, 80) : null));
  const labelK = daftar(kf.label, 501, (x) => (typeof x === 'string' ? x.slice(0, 80) : null));
  return {
    model: { jenis, nama: teks(m.nama, 120) || (jenis === 'yolo' ? 'YOLO' : 'RF-DETR'), kelas: kelasArr, param: angka(m.param), pustaka: teks(m.pustaka, 60), imgsz: angkaNull(m.imgsz) },
    dibuat: teks(o.dibuat, 40),
    arsitektur: daftar(o.arsitektur, 20000, (x) => {
      const a = obj(x);
      if (typeof a.nama !== 'string') return null;
      const dari = Array.isArray(a.dari) ? deret(a.dari, 20) : typeof a.dari === 'number' ? a.dari : undefined;
      return { nama: a.nama.slice(0, 200), kelas: teks(a.kelas, 80), param: angka(a.param), param_sendiri: angka(a.param_sendiri), anak: daftar(a.anak, 2000, (n) => (typeof n === 'string' ? n.slice(0, 200) : null)), masuk: a.masuk ?? null, keluar: a.keluar ?? null, urut: angkaNull(a.urut), dari };
    }),
    jejak: daftar(o.jejak, 10, (x) => {
      const j = obj(x);
      const citra = citraAman(j.citra);
      if (!citra) return null;
      return {
        berkas: teks(j.berkas, 200), citra, w: angka(j.w, 1), h: angka(j.h, 1),
        tahap: daftar(j.tahap, 40, (t) => { const tt = obj(t); return { id: teks(tt.id, 40), judul: teks(tt.judul, 60), sub: teks(tt.sub, 80), modul: teks(tt.modul, 200), bentuk: tt.bentuk ?? null, teks: teks(tt.teks, 1000), peta: daftar(tt.peta, 16, dekodePeta) }; }),
        dekoder: Array.isArray(j.dekoder) ? daftar(j.dekoder, 12, (d) => { const dd = obj(d); return { lapis: angka(dd.lapis), kotak: daftar(dd.kotak, 300, kotak), skor: deret(dd.skor, 300) }; }) : null,
        deteksi: daftar(j.deteksi, 1000, (d) => { const k = kotak(d); return k && Array.isArray(d) ? { k, skor: angka(d[4]), kelas: Math.floor(angka(d[5])) } : null; }),
        gt: daftar(j.gt, 2000, (d) => { const k = kotak(d); return k && Array.isArray(d) ? { k, kelas: Math.floor(angka(d[4])) } : null; }),
      };
    }),
    evaluasi: {
      metrik: { map: angkaNull(met.map), map50: angkaNull(met.map50), map75: angkaNull(met.map75), kecil: angkaNull(met.kecil), sedang: angkaNull(met.sedang), besar: angkaNull(met.besar), ar: angkaNull(met.ar) },
      per_kelas: daftar(ev.per_kelas, 500, (x) => { const k = obj(x); return { kelas: teks(k.kelas, 80), map: angka(k.map), map50: angka(k.map50), map75: angka(k.map75), ar: angka(k.ar), kecil: angkaNull(k.kecil), sedang: angkaNull(k.sedang), besar: angkaNull(k.besar), jumlah: angka(k.jumlah) }; }),
      kurva_pr: daftar(ev.kurva_pr, 500, (x) => { const k = obj(x); return { kelas: teks(k.kelas, 80), recall: deret(k.recall, 101), presisi: deret(k.presisi, 101) }; }),
      kurva_f1: { conf: deret(f1.conf, 101), presisi: deret(f1.presisi, 101), recall: deret(f1.recall, 101), f1: deret(f1.f1, 101), conf_terbaik: angka(f1.conf_terbaik), f1_terbaik: angka(f1.f1_terbaik), presisi_terbaik: angka(f1.presisi_terbaik), recall_terbaik: angka(f1.recall_terbaik) },
      konfusi: { label: labelK, nilai: daftar(kf.nilai, 501, (r) => deret(r, 501)), conf: angka(kf.conf) },
      hitung: { mae: angka(hit.mae), mape: angka(hit.mape), total_gt: angka(hit.total_gt), total_pred: angka(hit.total_pred), per_citra: daftar(hit.per_citra, 20000, (x) => { const c = obj(x); return { berkas: teks(c.berkas, 200), gt: angka(c.gt), pred: angka(c.pred) }; }) },
      contoh: daftar(ev.contoh, 12, (x) => {
        const c = obj(x); const citra = citraAman(c.citra); if (!citra) return null;
        return { berkas: teks(c.berkas, 200), citra, w: angka(c.w, 1), h: angka(c.h, 1), f1: angka(c.f1), tp: angka(c.tp), fp: angka(c.fp), fn: angka(c.fn),
          gt: daftar(c.gt, 2000, (d) => { const k = kotak(d); return k && Array.isArray(d) ? { k, kelas: Math.floor(angka(d[4])) } : null; }),
          pred: daftar(c.pred, 2000, (d) => { const k = kotak(d); return k && Array.isArray(d) ? { k, skor: angka(d[4]), kelas: Math.floor(angka(d[5])) } : null; }) };
      }),
      jumlah_citra: angka(ev.jumlah_citra), jumlah_objek: angka(ev.jumlah_objek), maks_det: angka(ev.maks_det, 100),
      mode: teks(ev.mode, 80),
      banding: ev.banding && typeof ev.banding === 'object' ? (() => { const b = obj(ev.banding), bm = obj(b.metrik), bf = obj(b.kurva_f1); return { mode: teks(b.mode, 80), metrik: { map: angkaNull(bm.map), map50: angkaNull(bm.map50), map75: angkaNull(bm.map75) }, f1_terbaik: angka(bf.f1_terbaik), conf_terbaik: angka(bf.conf_terbaik), mae: angka(b.mae) }; })() : null,
    },
    riwayat: Array.isArray(o.riwayat) ? daftar(o.riwayat, 5000, (x) => { const r = obj(x); const h: Record<string, number> = {}; for (const [k, v] of Object.entries(r).slice(0, 80)) if (typeof v === 'number' && Number.isFinite(v)) h[k.slice(0, 60)] = v; return h; }) : null,
    peringatan: daftar(o.peringatan, 10, (x) => (typeof x === 'string' ? x.slice(0, 300) : null)),
  };
}

export async function bacaBerkas(f: File): Promise<Paket> {
  if (f.size > MAKS_BYTE * 1.2) throw new Error('Berkas terlalu besar (maks 60 MB).');
  let isi: string;
  if (f.name.endsWith('.gz')) {
    const aliran = f.stream().pipeThrough(new DecompressionStream('gzip'));
    isi = await new Response(aliran).text();
  } else isi = await f.text();
  return bacaPaket(isi);
}

export const bentukTeks = (b: unknown): string => {
  if (Array.isArray(b)) {
    if (b.every((x) => typeof x === 'number')) return b.join('×');
    return b.map(bentukTeks).filter(Boolean).join(', ');
  }
  if (b && typeof b === 'object') return Object.entries(b as Record<string, unknown>).map(([k, v]) => `${k}: ${bentukTeks(v)}`).join(', ');
  return '';
};
