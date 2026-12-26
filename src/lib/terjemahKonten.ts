/** Terjemahan otomatis ISI materi (Indonesia → English) memakai Translator API bawaan Chrome (berjalan di perangkat,
 * tanpa server, tanpa kunci API). Kode tidak pernah dikirim ke penerjemah: `[[kode]]` dan `kode` diganti placeholder
 * lalu dikembalikan persis. Hasil disimpan di IndexedDB agar halaman berikutnya langsung tampil dalam English. */
import { useEffect, useState, useSyncExternalStore } from 'react';
import { bahasaAktif, useBahasa } from './bahasa';
import { KONTEN_EN } from './konten-en';

type Penerjemah = { translate: (t: string) => Promise<string> };
type ApiPenerjemah = {
  availability: (o: { sourceLanguage: string; targetLanguage: string }) => Promise<string>;
  create: (o: { sourceLanguage: string; targetLanguage: string; monitor?: (m: EventTarget) => void }) => Promise<Penerjemah>;
};

/** `mesin` = ada teks yang belum punya terjemahan tangan, jadi memakai penerjemah browser. `versi` naik saat terjemahan baru masuk. */
export type StatusTerjemah = { tahap: 'diam' | 'tidak-didukung' | 'mengunduh' | 'siap' | 'gagal'; progres: number; antre: number; mesin: boolean; versi: number };
let status: StatusTerjemah = { tahap: 'diam', progres: 0, antre: 0, mesin: false, versi: 0 };
const pendengar = new Set<() => void>();
function ubahStatus(s: Partial<StatusTerjemah>) {
  status = { ...status, ...s };
  pendengar.forEach((f) => f());
}
function useTahap(): StatusTerjemah['tahap'] {
  return useSyncExternalStore((f) => { pendengar.add(f); return () => pendengar.delete(f); }, () => status.tahap, () => status.tahap);
}
function useVersi() {
  return useSyncExternalStore((f) => { pendengar.add(f); return () => pendengar.delete(f); }, () => status.versi, () => status.versi);
}
export function useStatusTerjemah(): StatusTerjemah {
  return useSyncExternalStore((f) => { pendengar.add(f); return () => pendengar.delete(f); }, () => status, () => status);
}

function api(): ApiPenerjemah | null {
  const g = globalThis as unknown as { Translator?: ApiPenerjemah };
  return g.Translator ?? null;
}
export function didukung(): boolean {
  return api() !== null;
}

let penerjemah: Promise<Penerjemah | null> | null = null;
/** Panggil dari klik tombol EN (butuh user activation bila model perlu diunduh). */
export function siapkanPenerjemah(dariKlik = false): Promise<Penerjemah | null> {
  if (penerjemah) return penerjemah;
  if (!dariKlik && (status.tahap === 'gagal' || status.tahap === 'tidak-didukung')) return Promise.resolve(null);
  const A = api();
  if (!A) { ubahStatus({ tahap: 'tidak-didukung' }); return Promise.resolve(null); }
  penerjemah = (async () => {
    try {
      const ada = await A.availability({ sourceLanguage: 'id', targetLanguage: 'en' });
      if (ada === 'unavailable') { ubahStatus({ tahap: 'tidak-didukung' }); return null; }
      if (ada !== 'available') ubahStatus({ tahap: 'mengunduh', progres: 0 });
      const t = await A.create({
        sourceLanguage: 'id', targetLanguage: 'en',
        monitor(m) { m.addEventListener('downloadprogress', (e) => ubahStatus({ tahap: 'mengunduh', progres: (e as unknown as { loaded: number }).loaded ?? 0 })); },
      });
      ubahStatus({ tahap: 'siap', progres: 1 });
      return t;
    } catch {
      penerjemah = null;
      ubahStatus({ tahap: 'gagal' });
      return null;
    }
  })();
  return penerjemah;
}

/* ---------- cache (memori + IndexedDB) ---------- */
const memori = new Map<string, string>(Object.entries(KONTEN_EN));
/** Hasil terjemahan yang sudah berbahasa English (agar lapisan DOM tidak menerjemahkan ulang). */
const hasilEnglish = new Set<string>(Object.values(KONTEN_EN));
export function cacheSinkron(teks: string): string | undefined {
  return memori.get(teks);
}
export function tambahEnglish(kamus: Record<string, string>) {
  let baru = 0;
  for (const [k, v] of Object.entries(kamus)) if (memori.get(k) !== v) { memori.set(k, v); hasilEnglish.add(v); hasilEnglish.add(v.trim()); baru++; }
  if (baru) queueMicrotask(() => ubahStatus({ versi: status.versi + 1 }));
}
let judul: Promise<void> | null = null;
/** Judul modul, materi, dan soal. Penerjemah browser baru dipakai setelah daftar ini masuk. */
export function muatJudulEnglish(): Promise<void> {
  return (judul ??= fetch('/api/isi/judul-en').then(async (r) => { if (r.ok) tambahEnglish(await r.json() as Record<string, string>); else judul = null; }).catch(() => { judul = null; }));
}
/** Daftarkan teks yang memang sudah ditulis dalam English supaya tidak diterjemahkan lagi. */
export function tandaiEnglish(teks: (string | undefined)[]) {
  for (const t of teks) if (t) { memori.set(t, t); hasilEnglish.add(t); hasilEnglish.add(t.trim()); }
}
export function sudahEnglish(teks: string): boolean {
  return hasilEnglish.has(teks);
}
let db: Promise<IDBDatabase | null> | null = null;
function bukaDb(): Promise<IDBDatabase | null> {
  if (db) return db;
  db = new Promise((ok) => {
    try {
      const r = indexedDB.open('tempa-terjemah', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('en');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ok(null);
    } catch { ok(null); }
  });
  return db;
}
async function bacaCache(k: string): Promise<string | undefined> {
  const d = await bukaDb();
  if (!d) return undefined;
  return new Promise((ok) => {
    try {
      const r = d.transaction('en').objectStore('en').get(k);
      // hasil lama yang menerjemahkan nama Tempa dibuang
      r.onsuccess = () => ok(/\bTempa\b/.test(k) && !/\bTempa\b/.test(r.result ?? '') ? undefined : r.result as string | undefined);
      r.onerror = () => ok(undefined);
    } catch { ok(undefined); }
  });
}
async function tulisCache(k: string, v: string) {
  const d = await bukaDb();
  if (!d) return;
  try { d.transaction('en', 'readwrite').objectStore('en').put(v, k); } catch { /* abaikan */ }
}

/* ---------- pelindung kode ---------- */
/** Kode dan nama merek tidak diterjemahkan. */
const POLA_KODE = /(```[\s\S]*?```|\[\[.+?\]\]|`[^`\n]+`|\bTempa\b)/g;
const hitung = (s: string, x: string) => s.split(x).length - 1;

async function terjemahMentah(t: Penerjemah, teks: string): Promise<string> {
  if (!/[A-Za-z]{2}/.test(teks)) return teks;
  const awal = teks.match(/^\s*/)![0], akhir = teks.match(/\s*$/)![0];
  const inti = teks.trim();
  if (!inti) return teks;
  return awal + (await t.translate(inti)) + akhir;
}

/** Terjemahkan satu teks kaya. Mode utuh (kode diganti placeholder) dulu; bila placeholder/penanda rusak, per potongan. */
async function terjemahKaya(t: Penerjemah, teks: string): Promise<string> {
  const kode: string[] = [];
  const dengan = teks.replace(POLA_KODE, (m) => `⟦${kode.push(m) - 1}⟧`);
  if (kode.length === 0 && !teks.includes('*')) return terjemahMentah(t, teks);
  try {
    const hasil = await terjemahMentah(t, dengan);
    const utuh = kode.every((_, i) => hitung(hasil, `⟦${i}⟧`) === 1) && hitung(hasil, '**') === hitung(teks, '**');
    if (utuh) return hasil.replace(/⟦(\d+)⟧/g, (_, i) => kode[Number(i)]!);
  } catch { /* jatuh ke mode potongan */ }
  const potongan = teks.split(/(```[\s\S]*?```|\[\[.+?\]\]|`[^`\n]+`|\*\*[^*]+\*\*|\bTempa\b)/g);
  const keluar: string[] = [];
  for (const b of potongan) {
    if (!b || /^(```[\s\S]*```|\[\[.+\]\]|`[^`\n]+`|Tempa)$/.test(b)) keluar.push(b);
    else if (b.startsWith('**') && b.endsWith('**') && b.length > 4) keluar.push('**' + (await terjemahMentah(t, b.slice(2, -2))).trim() + '**');
    else keluar.push(await terjemahMentah(t, b));
  }
  return keluar.join('');
}

/* ---------- antrean ---------- */
const sedang = new Map<string, Promise<string>>();
let jalan = Promise.resolve();
export function terjemahkan(teks: string): Promise<string> {
  const ada = memori.get(teks);
  if (ada !== undefined) return Promise.resolve(ada);
  if (hasilEnglish.has(teks) || !/[A-Za-z]{2}/.test(teks.replace(POLA_KODE, ''))) { memori.set(teks, teks); return Promise.resolve(teks); }
  const proses = sedang.get(teks);
  if (proses) return proses;
  ubahStatus({ antre: status.antre + 1 });
  const p = (async () => {
    try {
      await muatJudulEnglish();
      const tangan = memori.get(teks);
      if (tangan !== undefined) return tangan;
      if (!status.mesin) ubahStatus({ mesin: true });
      const c = await bacaCache(teks);
      if (c !== undefined) { memori.set(teks, c); hasilEnglish.add(c); return c; }
      const t = await siapkanPenerjemah();
      if (!t) return teks;
      const giliran = jalan.then(() => terjemahKaya(t, teks));
      jalan = giliran.then(() => undefined, () => undefined);
      const hasil = await giliran;
      memori.set(teks, hasil);
      hasilEnglish.add(hasil);
      void tulisCache(teks, hasil);
      return hasil;
    } catch {
      return teks;
    } finally {
      sedang.delete(teks);
      ubahStatus({ antre: Math.max(0, status.antre - 1) });
    }
  })();
  sedang.set(teks, p);
  return p;
}

/** Teks isi materi dalam bahasa aktif. Saat English: tampil Indonesia sebentar, lalu diganti hasil terjemahan. */
export function useKonten(teks: string | undefined): string {
  const bahasa = useBahasa();
  const tahap = useTahap();
  useVersi();
  const [, paksa] = useState(0);
  const siap = teks !== undefined ? memori.get(teks) : undefined;
  useEffect(() => {
    if (bahasa !== 'en' || !teks || siap !== undefined || tahap === 'tidak-didukung' || tahap === 'mengunduh') return;
    let hidup = true;
    void terjemahkan(teks).then(() => { if (hidup) paksa((x) => x + 1); });
    return () => { hidup = false; };
  }, [bahasa, teks, siap, tahap]);
  if (!teks) return teks ?? '';
  return bahasa === 'en' && bahasaAktif() === 'en' ? siap ?? teks : teks;
}
