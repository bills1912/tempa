/* Runner SQL (sql.js / SQLite WASM). CSP: script & connect hanya ke CDN jsDelivr. */
'use strict';
const BASE = 'https://cdn.jsdelivr.net/npm/sql.js@1.15.2/dist/';
let SQL = null;
const post = self.postMessage.bind(self);
async function ensure() {
  if (SQL) return;
  importScripts(BASE + 'sql-wasm.js');
  // eslint-disable-next-line no-undef
  SQL = await initSqlJs({ locateFile: f => BASE + f });
}
function lastResult(db, query) {
  const rs = db.exec(query);
  if (!rs.length) return { columns: [], values: [] };
  return rs[rs.length - 1];
}
function same(a, b) {
  if (a === null || b === null) return a === b;
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  return a === b;
}
self.onmessage = async (ev) => {
  const msg = ev.data;
  if (!msg || msg.type !== 'run' || typeof msg.code !== 'string') return;
  const res = { tests: [], stdout: '', error: null, lint: [] };
  const t0 = performance.now();
  try {
    await ensure();
    const mk = () => { const d = new SQL.Database(); d.exec(msg.setup); return d; };
    const dbRef = mk();
    const exp = lastResult(dbRef, msg.ref);
    dbRef.close();
    const db = mk();
    let got;
    try { got = lastResult(db, msg.code); } catch (e) { res.error = 'SQL error: ' + String(e.message || e).slice(0, 400); }
    db.close();
    if (!res.error) {
      res.table = { columns: got.columns, values: got.values.slice(0, 50) };
      const colOk = JSON.stringify(got.columns) === JSON.stringify(exp.columns);
      res.tests.push({ name: 'Nama & urutan kolom: ' + exp.columns.join(', '), ok: colOk, msg: colOk ? '' : 'dapat: ' + got.columns.join(', ') });
      const countOk = got.values.length === exp.values.length;
      res.tests.push({ name: 'Jumlah baris = ' + exp.values.length, ok: countOk, msg: countOk ? '' : 'dapat ' + got.values.length + ' baris' });
      let firstBad = -1;
      for (let i = 0; i < Math.max(got.values.length, exp.values.length); i++) {
        const a = got.values[i] || [], b = exp.values[i] || [];
        if (a.length !== b.length || !a.every((v, j) => same(v, b[j]))) { firstBad = i; break; }
      }
      res.tests.push({ name: 'Isi & urutan baris sesuai', ok: firstBad === -1, msg: firstBad === -1 ? '' : 'baris ke-' + (firstBad + 1) + ' berbeda: ' + JSON.stringify(got.values[firstBad] || null) + ' vs ' + JSON.stringify(exp.values[firstBad]) });
      for (const c of (Array.isArray(msg.checks) ? msg.checks : [])) {
        let ok = false;
        try { ok = new RegExp(c.re, 'im').test(msg.code); } catch (e) { ok = false; }
        res.tests.push({ name: String(c.name), ok, msg: ok ? '' : 'Pola wajib tidak ditemukan' });
      }
    }
  } catch (e) {
    res.error = 'Runtime: ' + String(e && e.message || e).slice(0, 400);
  }
  res.ms = Math.round(performance.now() - t0);
  post({ type: 'result', result: res });
};
