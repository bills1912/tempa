/**
 * PROGRES BELAJAR — struktur data, validasi, penggabungan, dan analitik skor.
 * Dipakai bersama: server memvalidasi kiriman dengan `bersihkan()`, tampilan menghitung skor & rekomendasi.
 */
import { PELAJARAN } from './akademi/index.ts';
import { PELAJARAN_MODUL } from './modul/index.ts';
import { BAHASA, JALUR, PER_ID, TANTANGAN, poinMaks, type Bahasa, type Jalur, type Tantangan, type Tier } from './kurikulum/index.ts';

export type GayaPerayaan = 'tempa' | 'konfeti' | 'kembang-api' | 'minimal';
export type PengaturanPerayaan = {
  aktif: boolean;
  gaya: GayaPerayaan;
  /** 1 = lembut … 3 = meriah */
  intensitas: 1 | 2 | 3;
  suara: boolean;
  /** juga rayakan setiap rekor pribadi baru (bukan hanya saat semua tes lulus) */
  rekor: boolean;
};
export type Pengingat = { aktif: boolean; hari: number[]; jam: string; durasi: number; diubah: number };
export type Terbaik = { s: number; p: number; n: number; at: number };
export type Percobaan = { id: string; t: number; s: number; p: number; n: number };
export type Penempatan = { at: number; mulai: number; perTier: Record<string, [number, number]>; perJalur: Record<string, [number, number]> };

export type Progres = {
  v: 2;
  terbaik: Record<string, Terbaik>;
  percobaan: Percobaan[];
  hari: Record<string, number>;
  petunjuk: Record<string, number>;
  solusiDibuka: Record<string, true>;
  penempatan: Penempatan | null;
  pengingat: Pengingat;
  perayaan: PengaturanPerayaan;
  /** Akademi: per id pelajaran → l = jumlah langkah yang sudah dilalui berurutan, s = waktu selesai (0 = belum) */
  akademi: Record<string, ProgresPelajaran>;
  diubah: number;
};
export type ProgresPelajaran = { l: number; s: number };

export const PERAYAAN_BAWAAN: PengaturanPerayaan = { aktif: true, gaya: 'tempa', intensitas: 2, suara: false, rekor: true };
export const progresKosong = (): Progres => ({
  v: 2, terbaik: {}, percobaan: [], hari: {}, petunjuk: {}, solusiDibuka: {}, penempatan: null,
  pengingat: { aktif: false, hari: [1, 3, 5], jam: '19:30', durasi: 45, diubah: 0 },
  perayaan: { ...PERAYAAN_BAWAAN }, akademi: {}, diubah: 0,
});

/* ---------------- Validasi (anti data rusak / berbahaya) ---------------- */
const angka = (v: unknown, min: number, maks: number, bawaan = 0) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(maks, Math.max(min, v)) : bawaan;
const objek = (o: unknown): o is Record<string, unknown> => !!o && typeof o === 'object' && !Array.isArray(o);
const pasangan = (o: unknown) => (objek(o) ? Object.keys(o).filter((k) => k !== '__proto__' && k !== 'constructor' && k !== 'prototype').map((k) => [k, o[k]] as const) : []);
const idSah = (k: unknown): k is string => typeof k === 'string' && PER_ID.has(k);
const GAYA: GayaPerayaan[] = ['tempa', 'konfeti', 'kembang-api', 'minimal'];

export function bersihkan(o: unknown): Progres {
  const s = progresKosong();
  if (!objek(o)) return s;
  for (const [k, v] of pasangan(o.terbaik)) {
    if (idSah(k) && objek(v)) s.terbaik[k] = { s: angka(v.s, 0, poinMaks(PER_ID.get(k)!)), p: angka(v.p, 0, 100), n: angka(v.n, 0, 100), at: angka(v.at, 0, 9e15) };
  }
  if (Array.isArray(o.percobaan)) {
    s.percobaan = o.percobaan.filter((a): a is Record<string, unknown> => objek(a) && idSah(a.id)).slice(-400).map((a) => ({
      id: a.id as string, t: angka(a.t, 0, 9e15), s: angka(a.s, 0, poinMaks(PER_ID.get(a.id as string)!)), p: angka(a.p, 0, 100), n: angka(a.n, 0, 100),
    }));
  }
  for (const [k, v] of pasangan(o.hari).slice(-500)) if (/^\d{4}-\d{2}-\d{2}$/.test(k)) s.hari[k] = angka(v, 0, 1440);
  for (const [k, v] of pasangan(o.petunjuk)) if (idSah(k)) s.petunjuk[k] = Math.round(angka(v, 0, 10));
  for (const [k, v] of pasangan(o.solusiDibuka)) if (idSah(k) && v === true) s.solusiDibuka[k] = true;
  if (objek(o.penempatan)) {
    const p = o.penempatan;
    const perTier: Penempatan['perTier'] = {}, perJalur: Penempatan['perJalur'] = {};
    for (const [k, v] of pasangan(p.perTier)) if (/^[1-5]$/.test(k) && Array.isArray(v)) perTier[k] = [angka(v[0], 0, 99), angka(v[1], 0, 99)];
    for (const [k, v] of pasangan(p.perJalur)) if (k in JALUR && Array.isArray(v)) perJalur[k] = [angka(v[0], 0, 99), angka(v[1], 0, 99)];
    s.penempatan = { at: angka(p.at, 0, 9e15), mulai: Math.round(angka(p.mulai, 1, 5, 1)), perTier, perJalur };
  }
  if (objek(o.pengingat)) {
    const r = o.pengingat;
    s.pengingat = {
      aktif: r.aktif === true,
      hari: Array.isArray(r.hari) ? [...new Set(r.hari.filter((d): d is number => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6))] : [1, 3, 5],
      jam: typeof r.jam === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.jam) ? r.jam : '19:30',
      durasi: Math.round(angka(r.durasi, 5, 240, 45)),
      diubah: angka(r.diubah, 0, 9e15),
    };
  }
  if (objek(o.perayaan)) {
    const r = o.perayaan;
    s.perayaan = {
      aktif: r.aktif !== false,
      gaya: GAYA.includes(r.gaya as GayaPerayaan) ? (r.gaya as GayaPerayaan) : 'tempa',
      intensitas: ([1, 2, 3] as const).find((x) => x === r.intensitas) ?? 2,
      suara: r.suara === true,
      rekor: r.rekor !== false,
    };
  }
  for (const [k, v] of pasangan(o.akademi)) {
    const info = PELAJARAN.get(k);
    if (info && objek(v)) s.akademi[k] = { l: Math.round(angka(v.l, 0, info.pelajaran.langkah.length)), s: angka(v.s, 0, 9e15) };
  }
  s.diubah = angka(o.diubah, 0, 9e15);
  return s;
}

/** Menggabungkan dua progres (mis. lokal & server) tanpa kehilangan skor terbaik. */
export function gabungkan(a: Progres, b: Progres): Progres {
  const m = progresKosong();
  for (const src of [a, b]) {
    for (const [k, v] of Object.entries(src.terbaik)) {
      const kini = m.terbaik[k];
      if (!kini || v.s > kini.s || (v.s === kini.s && v.at > kini.at)) m.terbaik[k] = { ...v };
    }
    for (const [k, v] of Object.entries(src.hari)) m.hari[k] = Math.max(m.hari[k] ?? 0, v);
    for (const [k, v] of Object.entries(src.petunjuk)) m.petunjuk[k] = Math.max(m.petunjuk[k] ?? 0, v);
    for (const k of Object.keys(src.solusiDibuka)) m.solusiDibuka[k] = true;
    for (const [k, v] of Object.entries(src.akademi)) { const kini = m.akademi[k]; m.akademi[k] = { l: Math.max(kini?.l ?? 0, v.l), s: kini?.s && v.s ? Math.min(kini.s, v.s) : kini?.s || v.s }; }
  }
  const lihat = new Set<string>();
  m.percobaan = [...a.percobaan, ...b.percobaan]
    .filter((x) => { const k = `${x.id}@${x.t}`; if (lihat.has(k)) return false; lihat.add(k); return true; })
    .sort((x, y) => x.t - y.t).slice(-400);
  m.penempatan = (a.penempatan?.at ?? 0) >= (b.penempatan?.at ?? 0) ? a.penempatan : b.penempatan;
  m.pengingat = a.pengingat.diubah >= b.pengingat.diubah ? a.pengingat : b.pengingat;
  m.perayaan = a.diubah >= b.diubah ? a.perayaan : b.perayaan;
  m.diubah = Math.max(a.diubah, b.diubah);
  return m;
}

/* ---------------- Skor ---------------- */
export type HasilTes = { name: string; ok: boolean; msg?: string; ms?: number };
export type RincianSkor = { n: number; p: number; lulus: number; fPetunjuk: number; fKualitas: number; fSolusi: number; skor: number };

/** Skor = poin tier × (rasio lulus)² × faktor petunjuk × faktor kualitas × faktor solusi. */
export function hitungSkor(c: Tantangan, tes: HasilTes[], jumlahLint: number, progres: Progres): RincianSkor {
  const n = tes.length;
  const p = tes.filter((t) => t.ok).length;
  const lulus = n ? p / n : 0;
  const fPetunjuk = Math.max(0.55, 1 - 0.15 * (progres.petunjuk[c.id] ?? 0));
  const pakaiLint = c.lang === 'python' || c.lang === 'rust' || (c.lang === 'javascript' && !c.sim);
  const fKualitas = 1 - Math.min(0.2, 0.03 * (pakaiLint ? jumlahLint : 0));
  const fSolusi = progres.solusiDibuka[c.id] ? 0.3 : 1;
  return { n, p, lulus, fPetunjuk, fKualitas, fSolusi, skor: Math.round(poinMaks(c) * lulus * lulus * fPetunjuk * fKualitas * fSolusi) };
}

/* ---------------- Analitik ---------------- */
const HARI_MS = 86400000;
export const tanggal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const sudahDikuasai = (p: Progres, c: Tantangan) => (p.terbaik[c.id]?.s ?? 0) >= 0.9 * poinMaks(c);

export function statistikBahasa(p: Progres, lang: Bahasa, kini = Date.now()) {
  const daftar = TANTANGAN.filter((c) => c.lang === lang);
  const maks = daftar.reduce((s, c) => s + poinMaks(c), 0);
  const dapat = daftar.reduce((s, c) => s + (p.terbaik[c.id]?.s ?? 0), 0);
  const terakhir = p.percobaan.filter((a) => PER_ID.get(a.id)?.lang === lang).reduce((m, a) => Math.max(m, a.t), 0);
  const hariLalu = terakhir ? (kini - terakhir) / HARI_MS : Infinity;
  const kebugaran = terakhir ? Math.max(0.35, 0.5 ** (hariLalu / 30)) : 0;
  let tierCapai = 0;
  for (let t = 1 as Tier; t <= 5; t = (t + 1) as Tier) {
    const tl = daftar.filter((c) => c.tier === t);
    if (!tl.length) { if (tierCapai === t - 1) tierCapai = t; continue; }
    const tm = tl.reduce((s, c) => s + poinMaks(c), 0);
    const tg = tl.reduce((s, c) => s + (p.terbaik[c.id]?.s ?? 0), 0);
    if (tg / tm >= 0.6 && tierCapai === t - 1) tierCapai = t; else break;
  }
  while (tierCapai > 0 && !daftar.some((c) => c.tier <= tierCapai)) tierCapai--;
  return { lang, maks, dapat, penguasaan: maks ? dapat / maks : 0, kebugaran, hariLalu, tierCapai, jumlah: daftar.length };
}

export function statistikTier(p: Progres, t: Tier) {
  const daftar = TANTANGAN.filter((c) => c.tier === t);
  const maks = daftar.reduce((s, c) => s + poinMaks(c), 0);
  const dapat = daftar.reduce((s, c) => s + (p.terbaik[c.id]?.s ?? 0), 0);
  return { t, maks, dapat, rasio: maks ? dapat / maks : 0, sertifikat: maks > 0 && dapat / maks >= 0.7 };
}

export function ratingTempa(p: Progres, kini = Date.now()) {
  const bugar = Object.fromEntries((Object.keys(BAHASA) as Bahasa[]).map((l) => [l, statistikBahasa(p, l, kini).kebugaran]));
  return TANTANGAN.reduce((s, c) => s + (p.terbaik[c.id]?.s ?? 0) * (bugar[c.lang] ?? 0), 0);
}

export function penguasaanJalur(p: Progres, j: Jalur) {
  const daftar = TANTANGAN.filter((c) => c.track === j);
  const maks = daftar.reduce((s, c) => s + poinMaks(c), 0);
  return maks ? daftar.reduce((s, c) => s + (p.terbaik[c.id]?.s ?? 0), 0) / maks : 0;
}

export function rekomendasi(p: Progres, n = 3) {
  const mulai = p.penempatan?.mulai ?? 1;
  return TANTANGAN.filter((c) => !sudahDikuasai(p, c))
    .map((c) => ({ c, bawah: c.tier < mulai ? 1 : 0, jm: penguasaanJalur(p, c.track), baru: p.terbaik[c.id] ? 0 : 1 }))
    .sort((a, b) => a.bawah - b.bawah || a.c.tier - b.c.tier || Number(a.c.lang !== 'python') - Number(b.c.lang !== 'python') || a.baru - b.baru || a.jm - b.jm || a.c.id.localeCompare(b.c.id))
    .slice(0, n).map((x) => x.c);
}

export function aktivitasHarian(p: Progres) {
  const m: Record<string, number> = { ...p.hari };
  for (const a of p.percobaan) { const d = tanggal(new Date(a.t)); m[d] = (m[d] ?? 0) + 3; }
  return m;
}
export function hariBeruntun(p: Progres, kini = Date.now()) {
  const akt = aktivitasHarian(p);
  let d = new Date(kini);
  if (!akt[tanggal(d)]) d = new Date(kini - HARI_MS);
  let s = 0;
  while (akt[tanggal(d)]) { s++; d = new Date(d.getTime() - HARI_MS); }
  return s;
}
export function menitMingguIni(p: Progres, kini = Date.now()) {
  let total = 0;
  for (let i = 0; i < 7; i++) total += p.hari[tanggal(new Date(kini - i * HARI_MS))] ?? 0;
  return total;
}

export const latihanTuntas = (p: Progres) => PELAJARAN_MODUL.filter((c) => { const t = p.terbaik[c.id]; return !!t && t.n > 0 && t.p === t.n; }).length;

/** Ringkasan untuk halaman Tim (admin/mentor). */
export function ringkasan(p: Progres, kini = Date.now()) {
  const terakhir = p.percobaan.reduce((m, a) => Math.max(m, a.t), 0);
  return {
    rating: Math.round(ratingTempa(p, kini)),
    dikuasai: TANTANGAN.filter((c) => sudahDikuasai(p, c)).length,
    total: TANTANGAN.length,
    latihan: latihanTuntas(p),
    totalLatihan: PELAJARAN_MODUL.length,
    beruntun: hariBeruntun(p, kini),
    menit7: menitMingguIni(p, kini),
    tierSertifikat: ([1, 2, 3, 4, 5] as Tier[]).filter((t) => statistikTier(p, t).sertifikat).length,
    terakhir: terakhir || null,
    bahasa: Object.fromEntries((Object.keys(BAHASA) as Bahasa[]).map((l) => [l, Math.round(statistikBahasa(p, l, kini).penguasaan * 100)])),
  };
}
