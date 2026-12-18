/**
 * MENJALANKAN KODE di browser, terisolasi:
 * - Python (Pyodide), SQL (SQLite WASM): worker persisten di /runner (CSP sendiri, tanpa akses API).
 * - JavaScript & simulasi: worker baru per eksekusi, dihentikan paksa saat timeout.
 * - R (webR): iframe sandbox ber-origin opaque (/r-sandbox.html).
 * - SPARQL: worker modul berisi mesin RDF milik Tempa (tanpa eksekusi kode), dihentikan saat timeout.
 */
import type { Tantangan } from '../../shared/kurikulum/index.ts';
import type { HasilTes } from '../../shared/progres.ts';

export type Lint = { line: number; code: string; msg: string };
export type HasilJalan = {
  tests: HasilTes[];
  lint?: Lint[];
  stdout?: string;
  error?: string | null;
  viz?: unknown;
  table?: { columns: string[]; values: unknown[][] };
  runs?: SimRun[];
  ms?: number;
  /** Rust: hasil rustfmt bila format kode belum rapi. */
  rapi?: string;
};
export type SimRun = { seed: number; finished: boolean; crashed: boolean; crashReason: string; time: number; laps: number; lapTimes: number[]; frames: number[][]; obstacles: { x: number; y: number; r: number; phase: number; amp: number; h: number }[] };

const persisten: { python: Worker | null; sql: Worker | null } = { python: null, sql: null };
export const termuat = { python: false, sql: false, r: false };
let urut = 0;

function buatPersisten(lang: 'python' | 'sql') {
  persisten[lang] ??= new Worker(lang === 'python' ? '/runner/py-worker.js' : '/runner/sql-worker.js');
  return persisten[lang]!;
}

function jalankanDi(w: Worker, muatan: Record<string, unknown>, ms: number, saatMati: () => void): Promise<HasilJalan> {
  return new Promise((selesai) => {
    const id = ++urut;
    const t = setTimeout(() => {
      w.terminate(); saatMati();
      selesai({ error: `Timeout: eksekusi melebihi ${Math.round(ms / 1000)} detik (cek loop tak berhenti / kompleksitas).`, tests: [] });
    }, ms);
    w.onmessage = (ev) => {
      const m = ev.data;
      if (!m || m.type !== 'result' || (m.id !== undefined && m.id !== id)) return;
      clearTimeout(t);
      selesai(m.result && typeof m.result === 'object' ? m.result : { error: 'Hasil tidak valid', tests: [] });
    };
    w.onerror = (e) => {
      clearTimeout(t); w.terminate(); saatMati();
      selesai({ error: 'Runtime gagal dimuat: ' + (e.message || 'periksa koneksi internet ke CDN'), tests: [] });
    };
    w.postMessage({ ...muatan, id });
  });
}

/* ---------- R di iframe sandbox ---------- */
let bingkaiR: HTMLIFrameElement | null = null;
let siapR: Promise<void> | null = null;
function matikanR() { bingkaiR?.remove(); bingkaiR = null; siapR = null; termuat.r = false; }
function jembatanR() {
  if (!siapR) {
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts');
    f.src = '/r-sandbox.html';
    f.title = 'Sandbox R';
    f.hidden = true;
    bingkaiR = f;
    siapR = new Promise((ok, gagal) => {
      const t = setTimeout(() => { window.removeEventListener('message', dengar); gagal(new Error('Sandbox R tidak merespons')); }, 20000);
      function dengar(ev: MessageEvent) {
        if (ev.source !== f.contentWindow || ev.data?.type !== 'ready') return;
        window.removeEventListener('message', dengar); clearTimeout(t); ok();
      }
      window.addEventListener('message', dengar);
    });
    document.body.appendChild(f);
  }
  return siapR;
}
async function jalankanR(kode: string, tes: string, ms: number): Promise<HasilJalan> {
  try { await jembatanR(); } catch (e) { matikanR(); return { error: (e as Error).message, tests: [] }; }
  const f = bingkaiR!;
  return new Promise((selesai) => {
    const id = ++urut;
    const t = setTimeout(() => { window.removeEventListener('message', dengar); matikanR(); selesai({ error: `Timeout: eksekusi R melebihi ${Math.round(ms / 1000)} detik.`, tests: [] }); }, ms + 5000);
    function dengar(ev: MessageEvent) {
      if (ev.source !== f.contentWindow) return;
      const m = ev.data;
      if (!m || m.type !== 'result' || m.id !== id) return;
      window.removeEventListener('message', dengar); clearTimeout(t);
      termuat.r = m.loaded === true;
      selesai(m.result && typeof m.result === 'object' ? m.result : { error: 'Hasil tidak valid', tests: [] });
    }
    window.addEventListener('message', dengar);
    f.contentWindow!.postMessage({ type: 'run', id, code: kode, tests: tes, ms }, '*');
  });
}

/** Memanaskan runtime Python saat halaman tantangan Python dibuka. */
export function panaskan(lang: string) {
  if (lang !== 'python' || termuat.python) return;
  const w = buatPersisten('python');
  w.onmessage = (ev) => { if (ev.data?.type === 'ready') termuat.python = true; };
  w.postMessage({ type: 'warm', id: ++urut });
}

export async function jalankan(c: Tantangan, kode: string): Promise<HasilJalan> {
  let h: HasilJalan;
  if (c.sim) {
    const w = new Worker('/runner/sim-worker.js');
    h = await jalankanDi(w, { type: 'run', code: kode, level: c.sim }, 25000, () => {});
    w.terminate();
  } else if (c.lang === 'javascript') {
    const w = new Worker('/runner/js-worker.js');
    h = await jalankanDi(w, { type: 'run', code: kode, tests: c.tests }, 12000, () => {});
    w.terminate();
  } else if (c.lang === 'sparql') {
    const w = new Worker(new URL('./sparqlWorker.ts', import.meta.url), { type: 'module' });
    h = await jalankanDi(w, { type: 'run', code: kode, setup: c.setup ?? '', ref: c.ref, checks: c.sqlChecks ?? [], inferensi: c.inferensi }, 10000, () => {});
    w.terminate();
  } else if (c.lang === 'rust') {
    const w = new Worker('/runner/rs-worker.js');
    h = await jalankanDi(w, { type: 'run', code: kode, tests: c.tests ?? '', forbid: c.forbid ?? [], keluaran: c.keluaran, wajib: c.wajib ?? [] }, 60000, () => {});
    w.terminate();
  } else if (c.lang === 'r') {
    h = await jalankanR(kode, c.tests ?? '', termuat.r ? 45000 : 240000);
  } else {
    const lang = c.lang;
    const pertama = !termuat[lang];
    const ms = lang === 'python' ? (pertama ? 150000 : 30000) : (pertama ? 60000 : 15000);
    const muatan = lang === 'sql'
      ? { type: 'run', code: kode, setup: c.setup, ref: c.ref, checks: c.sqlChecks ?? [] }
      : { type: 'run', code: kode, tests: c.tests, forbid: c.forbid ?? [], pkgs: c.pkgs ?? [] };
    h = await jalankanDi(buatPersisten(lang), muatan, ms, () => { persisten[lang] = null; termuat[lang] = false; });
    if (!/^Timeout|^Runtime gagal/.test(h.error ?? '')) termuat[lang] = true;
  }
  h.tests = Array.isArray(h.tests) ? h.tests.filter((t) => t && typeof t === 'object').slice(0, 60) : [];
  return h;
}

export const pesanMemuat = (lang: string) => ({
  python: 'Memuat Python 3.14 (Pyodide) — sekali per sesi',
  r: 'Memuat R (webR, ±20 MB) — sekali per sesi, bisa 30–90 detik',
  sql: 'Memuat SQLite WASM',
  rust: 'Mengompilasi di Rust Playground (play.rust-lang.org), biasanya 3–10 detik',
} as Record<string, string>)[lang];

/** Menjalankan contoh Rust dari materi (program utuh, tanpa tes, tanpa Clippy/rustfmt). */
export async function jalankanContohRust(kode: string): Promise<HasilJalan> {
  const w = new Worker('/runner/rs-worker.js');
  const h = await jalankanDi(w, { type: 'run', code: kode, tests: '', contoh: true }, 60000, () => {});
  w.terminate();
  return h;
}
