/* Runner JavaScript — Web Worker terisolasi.
 * CSP khusus file ini: connect-src 'none' (kode pengguna tidak bisa memanggil jaringan/API).
 * Worker baru dibuat untuk setiap run dan dihentikan paksa saat timeout.
 */
'use strict';
const post = self.postMessage.bind(self);

function deepEq(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && deepEq(a[k], b[k]));
}
function show(v) {
  try { return JSON.stringify(v).slice(0, 300); } catch (e) { return String(v).slice(0, 300); }
}
class AssertionError extends Error {}

function miniLint(code) {
  const issues = [];
  const stripped = code
    .replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, '')
    .replace(/(['"`])(?:\\.|(?!\1)[^\\\n])*\1/g, '""')
    .replace(/\/(?![*/])(?:\\.|\[(?:\\.|[^\]])*\]|[^/\n])+\/[gimsuyd]*/g, '/r/');
  stripped.split('\n').forEach((line, i) => {
    if (/\bvar\s+[A-Za-z_$]/.test(line)) issues.push({ line: i + 1, code: 'no-var', msg: 'Gunakan let/const, bukan var' });
    if (/[^=!<>]==(?!=)|!=(?!=)/.test(line)) issues.push({ line: i + 1, code: 'eqeqeq', msg: 'Gunakan === / !==' });
    if (line.length > 120) issues.push({ line: i + 1, code: 'max-len', msg: 'Baris > 120 karakter' });
  });
  return issues.slice(0, 40);
}

self.onmessage = async (ev) => {
  const msg = ev.data;
  if (!msg || msg.type !== 'run' || typeof msg.code !== 'string' || typeof msg.tests !== 'string') return;
  const logs = [];
  const fakeConsole = {
    log: (...a) => { if (logs.length < 500) logs.push(a.map(x => typeof x === 'string' ? x : show(x)).join(' ')); },
  };
  fakeConsole.info = fakeConsole.warn = fakeConsole.error = fakeConsole.log;
  const registry = [];
  const api = {
    test: (name, fn) => registry.push([String(name), fn]),
    assert: (c, m) => { if (!c) throw new AssertionError(m || 'Assertion gagal'); },
    assertEq: (a, b, m) => { if (!deepEq(a, b)) throw new AssertionError((m ? m + ': ' : '') + 'dapat ' + show(a) + ', harap ' + show(b)); },
    assertClose: (a, b, tol = 1e-6, m) => { if (!(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)))) throw new AssertionError((m ? m + ': ' : '') + 'dapat ' + a + ', harap ' + b); },
  };
  const res = { tests: [], stdout: '', error: null, lint: miniLint(msg.code) };
  const t0 = performance.now();
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function('test', 'assert', 'assertEq', 'assertClose', 'console', '"use strict";\n' + msg.code + '\n;\n' + msg.tests);
    fn(api.test, api.assert, api.assertEq, api.assertClose, fakeConsole);
  } catch (e) {
    res.error = (e && e.name ? e.name + ': ' : '') + String(e && e.message || e).slice(0, 600);
  }
  if (!res.error) {
    for (const [name, f] of registry) {
      const t1 = performance.now();
      try {
        await Promise.race([
          Promise.resolve().then(f),
          new Promise((_, rej) => setTimeout(() => rej(new Error('Timeout 4 detik')), 4000))
        ]);
        res.tests.push({ name, ok: true, msg: '', ms: +(performance.now() - t1).toFixed(1) });
      } catch (e) {
        const m = e instanceof AssertionError ? e.message : (e && e.name ? e.name + ': ' : '') + String(e && e.message || e);
        res.tests.push({ name, ok: false, msg: m.slice(0, 400), ms: +(performance.now() - t1).toFixed(1) });
      }
    }
  }
  res.stdout = logs.join('\n').slice(-20000);
  res.ms = Math.round(performance.now() - t0);
  post({ type: 'result', result: res });
};
