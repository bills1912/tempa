/* Runner simulasi Autopilot. CSP: script-src 'self' 'unsafe-eval'; connect-src 'none'. */
'use strict';
importScripts('/runner/sim-core.js');
const post = self.postMessage.bind(self);
self.onmessage = (ev) => {
  const msg = ev.data;
  if (!msg || msg.type !== 'run' || typeof msg.code !== 'string') return;
  const level = Number(msg.level);
  const S = self.TempaSim;
  if (!S.LEVELS[level]) return;
  let control;
  try {
    // eslint-disable-next-line no-new-func
    control = new Function('"use strict";\n' + msg.code + '\n;return typeof control === "function" ? control : null;')();
    if (!control) throw new Error('Fungsi control(s, mem) tidak ditemukan');
  } catch (e) {
    post({ type: 'result', result: { error: String(e && e.message || e).slice(0, 500), tests: [] } });
    return;
  }
  const t0 = performance.now();
  const runs = S.LEVELS[level].seeds.map((seed, i) => {
    const r = S.simulate(level, control, seed, { frameEvery: 2 });
    if (i > 0) r.frames = [];
    return r;
  });
  const tests = S.grade(level, runs).map(t => ({ ...t, ms: 0 }));
  post({ type: 'result', result: { tests, runs, error: null, stdout: '', lint: [], ms: Math.round(performance.now() - t0) } });
};
