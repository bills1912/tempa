/* Tempa — aplikasi utama. Tanpa framework, tanpa eval di main thread.
 * Semua data dinamis dirender dengan escape (esc) atau textContent.
 */
(() => {
  'use strict';

  /* ---------- util ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
  const rich = (s) => esc(s).replace(/\[\[(.+?)\]\]/g, '<code>$1</code>');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const num = (v, a, b, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d);
  const today = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const fmt = (n) => new Intl.NumberFormat('id-ID').format(Math.round(n));
  const pct = (x) => Math.round(x * 100) + '%';
  const toastEl = $('#toast');
  let toastT = 0;
  function toast(msg, ms = 3200) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastT);
    toastT = setTimeout(() => { toastEl.hidden = true; }, ms);
  }
  const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* penuh / diblokir */ } };

  /* ---------- meta ---------- */
  const TIERS = {
    1: { name: 'Fondasi', sub: 'Vanilla, from scratch' },
    2: { name: 'Praktisi', sub: 'Algoritma inti data science' },
    3: { name: 'Engineer', sub: 'Siap produksi' },
    4: { name: 'Industri', sub: 'Standar klien & SLA' },
    5: { name: 'Riset', sub: 'Setara komponen paper' }
  };
  const TRACKS = {
    fondasi: 'Fondasi engineering', data: 'Data & SQL', ml: 'Machine learning', dl: 'Deep learning',
    cv: 'Computer vision & RS', pr: 'Pattern recognition', ai: 'AI engineering', sim: 'Simulasi & kontrol'
  };
  const LANGS = { python: 'Python', javascript: 'JavaScript', r: 'R', sql: 'SQL' };
  const BASE = [0, 100, 200, 350, 550, 800];
  const CH = [...(window.TEMPA_PY || []), ...(window.TEMPA_OTHER || [])];
  const BYID = new Map(CH.map((c) => [c.id, c]));
  const PLACEMENT = window.TEMPA_PLACEMENT || [];
  const maxOf = (c) => BASE[c.tier];

  /* ---------- state & validasi ---------- */
  const KEY = 'tempa:v1';
  const DEF = () => ({
    v: 1, best: {}, attempts: [], days: {}, hints: {}, revealed: {}, placement: null,
    reminder: { enabled: false, days: [1, 3, 5], time: '19:30', dur: 45, updatedAt: 0 }, updatedAt: 0
  });
  const isId = (k) => typeof k === 'string' && BYID.has(k);
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  function entries(o) { return o && typeof o === 'object' && !Array.isArray(o) ? Object.keys(o).filter((k) => own(o, k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype').map((k) => [k, o[k]]) : []; }

  function sanitize(o) {
    const s = DEF();
    if (!o || typeof o !== 'object' || Array.isArray(o)) return s;
    for (const [k, v] of entries(o.best)) {
      if (isId(k) && v && typeof v === 'object') s.best[k] = { s: num(v.s, 0, maxOf(BYID.get(k))), p: num(v.p, 0, 100), n: num(v.n, 0, 100), at: num(v.at, 0, 9e15) };
    }
    if (Array.isArray(o.attempts)) {
      s.attempts = o.attempts.filter((a) => a && typeof a === 'object' && isId(a.id)).slice(-400)
        .map((a) => ({ id: a.id, t: num(a.t, 0, 9e15), s: num(a.s, 0, 1000), p: num(a.p, 0, 100), n: num(a.n, 0, 100) }));
    }
    for (const [k, v] of entries(o.days).slice(-500)) if (/^\d{4}-\d{2}-\d{2}$/.test(k)) s.days[k] = num(v, 0, 1440);
    for (const [k, v] of entries(o.hints)) if (isId(k)) s.hints[k] = Math.round(num(v, 0, 10));
    for (const [k, v] of entries(o.revealed)) if (isId(k) && v === true) s.revealed[k] = true;
    const p = o.placement;
    if (p && typeof p === 'object' && !Array.isArray(p)) {
      const tierRes = {};
      for (const [k, v] of entries(p.perTier)) if (/^[1-5]$/.test(k) && Array.isArray(v)) tierRes[k] = [num(v[0], 0, 99), num(v[1], 0, 99)];
      const trackRes = {};
      for (const [k, v] of entries(p.perTrack)) if (own(TRACKS, k) && Array.isArray(v)) trackRes[k] = [num(v[0], 0, 99), num(v[1], 0, 99)];
      s.placement = { at: num(p.at, 0, 9e15), start: Math.round(num(p.start, 1, 5, 1)), perTier: tierRes, perTrack: trackRes };
    }
    const r = o.reminder;
    if (r && typeof r === 'object') {
      s.reminder = {
        enabled: r.enabled === true,
        days: Array.isArray(r.days) ? [...new Set(r.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))] : [1, 3, 5],
        time: typeof r.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(r.time) ? r.time : '19:30',
        dur: Math.round(num(r.dur, 5, 240, 45)),
        updatedAt: num(r.updatedAt, 0, 9e15)
      };
    }
    s.updatedAt = num(o.updatedAt, 0, 9e15);
    return s;
  }

  function safeParse(txt) {
    try {
      return JSON.parse(txt, (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype' ? undefined : v));
    } catch (e) { return null; }
  }

  function merge(a, b) {
    const m = DEF();
    for (const src of [a, b]) {
      for (const [k, v] of Object.entries(src.best)) {
        const cur = m.best[k];
        if (!cur || v.s > cur.s || (v.s === cur.s && v.at > cur.at)) m.best[k] = { ...v };
      }
      for (const [k, v] of Object.entries(src.days)) m.days[k] = Math.max(m.days[k] || 0, v);
      for (const [k, v] of Object.entries(src.hints)) m.hints[k] = Math.max(m.hints[k] || 0, v);
      for (const k of Object.keys(src.revealed)) m.revealed[k] = true;
    }
    const seen = new Set();
    m.attempts = [...a.attempts, ...b.attempts].filter((x) => { const key = x.id + '@' + x.t; if (seen.has(key)) return false; seen.add(key); return true; })
      .sort((x, y) => x.t - y.t).slice(-400);
    m.placement = (a.placement?.at || 0) >= (b.placement?.at || 0) ? a.placement : b.placement;
    m.reminder = (a.reminder.updatedAt || 0) >= (b.reminder.updatedAt || 0) ? a.reminder : b.reminder;
    m.updatedAt = Math.max(a.updatedAt, b.updatedAt);
    return m;
  }

  let state = sanitize(safeParse(lsGet(KEY)));
  let account = { user: null, syncing: false, lastSync: 0, error: '' };

  function save() {
    state.updatedAt = Date.now();
    lsSet(KEY, JSON.stringify(state));
    scheduleSync();
  }

  /* ---------- API & sinkronisasi ---------- */
  async function api(path, opts = {}) {
    const res = await fetch(path, {
      method: opts.method || 'GET',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-Tempa-CSRF': '1' },
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (!res.ok) {
      const err = new Error((data && typeof data.error === 'string' && data.error.slice(0, 200)) || 'HTTP ' + res.status);
      err.status = res.status;
      throw err;
    }
    return data;
  }
  let syncTimer = 0;
  let syncBusy = false;
  let syncAgain = false;
  function scheduleSync() {
    if (!account.user) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(pushSync, 1500);
  }
  async function pushSync() {
    if (!account.user) return;
    if (syncBusy) { syncAgain = true; return; }
    syncBusy = true;
    try {
      await api('/api/progress', { method: 'PUT', body: { progress: state } });
      account.lastSync = Date.now();
      account.error = '';
    } catch (e) {
      account.error = e.message;
      if (e.status === 401) account.user = null;
    } finally {
      syncBusy = false;
      if (syncAgain) { syncAgain = false; scheduleSync(); }
      if (currentView === 'akun') renderAccount();
    }
  }
  async function pullSync() {
    if (!account.user) return;
    try {
      const data = await api('/api/progress');
      const remote = sanitize(data && data.progress);
      state = merge(state, remote);
      lsSet(KEY, JSON.stringify(state));
      await pushSync();
      render();
    } catch (e) { account.error = e.message; }
  }
  async function loadMe() {
    try {
      const me = await api('/api/me');
      account.user = me && typeof me.username === 'string' ? me.username : null;
    } catch (e) { account.user = null; }
    $('#nav-akun').textContent = account.user ? account.user : 'Akun';
    if (account.user) await pullSync();
  }

  /* ---------- skor & analitik ---------- */
  const DAY = 86400000;
  function langStats(lang) {
    const list = CH.filter((c) => c.lang === lang);
    const max = list.reduce((s, c) => s + maxOf(c), 0);
    const got = list.reduce((s, c) => s + (state.best[c.id]?.s || 0), 0);
    const last = state.attempts.filter((a) => BYID.get(a.id).lang === lang).reduce((m, a) => Math.max(m, a.t), 0);
    const days = last ? (Date.now() - last) / DAY : Infinity;
    const fresh = last ? Math.max(0.35, 0.5 ** (days / 30)) : 0;
    let tierReached = 0;
    for (let t = 1; t <= 5; t++) {
      const tl = list.filter((c) => c.tier === t);
      if (!tl.length) { if (tierReached === t - 1) tierReached = t; continue; }
      const tm = tl.reduce((s, c) => s + maxOf(c), 0);
      const tg = tl.reduce((s, c) => s + (state.best[c.id]?.s || 0), 0);
      if (tg / tm >= 0.6 && tierReached === t - 1) tierReached = t; else break;
    }
    const hasAny = (t) => list.some((c) => c.tier <= t);
    while (tierReached > 0 && !hasAny(tierReached)) tierReached--;
    return { lang, max, got, mastery: max ? got / max : 0, fresh, days, tierReached, count: list.length };
  }
  function tierStats(t) {
    const list = CH.filter((c) => c.tier === t);
    const max = list.reduce((s, c) => s + maxOf(c), 0);
    const got = list.reduce((s, c) => s + (state.best[c.id]?.s || 0), 0);
    return { t, max, got, ratio: max ? got / max : 0, certified: max > 0 && got / max >= 0.7 };
  }
  function rating() {
    const fr = {};
    for (const l of Object.keys(LANGS)) fr[l] = langStats(l).fresh;
    return CH.reduce((s, c) => s + (state.best[c.id]?.s || 0) * (fr[c.lang] || 0), 0);
  }
  function trackMastery(track) {
    const list = CH.filter((c) => c.track === track);
    const max = list.reduce((s, c) => s + maxOf(c), 0);
    return max ? list.reduce((s, c) => s + (state.best[c.id]?.s || 0), 0) / max : 0;
  }
  function startTier() { return state.placement?.start || 1; }
  function recommendations(n = 3) {
    const start = startTier();
    return CH.filter((c) => (state.best[c.id]?.s || 0) < 0.9 * maxOf(c))
      .map((c) => ({ c, below: c.tier < start ? 1 : 0, tm: trackMastery(c.track), part: state.best[c.id] ? 0 : 1 }))
      .sort((a, b) => a.below - b.below || a.c.tier - b.c.tier || a.part - b.part || a.tm - b.tm || a.c.id.localeCompare(b.c.id))
      .slice(0, n).map((x) => x.c);
  }
  function activityByDay() {
    const m = { ...state.days };
    for (const a of state.attempts) { const d = today(new Date(a.t)); m[d] = (m[d] || 0) + 3; }
    return m;
  }
  function streak() {
    const act = activityByDay();
    let d = new Date();
    if (!act[today(d)]) d = new Date(Date.now() - DAY);
    let s = 0;
    while (act[today(d)]) { s++; d = new Date(d.getTime() - DAY); }
    return s;
  }
  function weekMinutes() {
    let total = 0;
    for (let i = 0; i < 7; i++) total += state.days[today(new Date(Date.now() - i * DAY))] || 0;
    return total;
  }
  function scoreFor(ch, res) {
    const n = res.tests.length;
    const p = res.tests.filter((t) => t.ok).length;
    const pass = n ? p / n : 0;
    const hintF = Math.max(0.55, 1 - 0.15 * (state.hints[ch.id] || 0));
    const lintN = (ch.lang === 'python' || (ch.lang === 'javascript' && !ch.sim)) ? (res.lint || []).length : 0;
    const qualF = 1 - Math.min(0.2, 0.03 * lintN);
    const revF = state.revealed[ch.id] ? 0.3 : 1;
    return { n, p, pass, hintF, qualF, revF, score: Math.round(BASE[ch.tier] * pass * pass * hintF * qualF * revF) };
  }

  /* ---------- runner ---------- */
  const workers = { python: null, sql: null };
  const loaded = { python: false, r: false, sql: false };
  let runSeq = 0;
  function persistent(lang) {
    if (!workers[lang]) {
      const url = { python: '/js/workers/py-worker.js', sql: '/js/workers/sql-worker.js' }[lang];
      workers[lang] = new Worker(url);
    }
    return workers[lang];
  }
  function runWith(w, payload, ms, onKill) {
    return new Promise((resolve) => {
      const id = ++runSeq;
      const timer = setTimeout(() => {
        w.terminate();
        onKill();
        resolve({ error: 'Timeout: eksekusi melebihi ' + Math.round(ms / 1000) + ' detik (cek infinite loop / kompleksitas).', tests: [], lint: [] });
      }, ms);
      w.onmessage = (ev) => {
        const m = ev.data;
        if (!m || m.type !== 'result') return;
        if (m.id !== undefined && m.id !== id) return;
        clearTimeout(timer);
        resolve(m.result && typeof m.result === 'object' ? m.result : { error: 'Hasil tidak valid', tests: [] });
      };
      w.onerror = (e) => {
        clearTimeout(timer);
        w.terminate();
        onKill();
        resolve({ error: 'Worker gagal dimuat: ' + (e.message || 'cek koneksi ke CDN'), tests: [], lint: [] });
      };
      w.postMessage({ ...payload, id });
    });
  }
  /* R berjalan di iframe sandbox (origin opaque) dengan CSP sendiri. */
  let rFrame = null;
  let rReady = null;
  function killR() { if (rFrame) rFrame.remove(); rFrame = null; rReady = null; loaded.r = false; }
  function rBridge() {
    if (!rReady) {
      rFrame = document.createElement('iframe');
      rFrame.setAttribute('sandbox', 'allow-scripts');
      rFrame.src = '/r-sandbox.html';
      rFrame.title = 'R sandbox';
      rFrame.hidden = true;
      const frame = rFrame;
      rReady = new Promise((resolve, reject) => {
        const t = setTimeout(() => { window.removeEventListener('message', on); reject(new Error('Sandbox R tidak merespons')); }, 20000);
        function on(ev) {
          if (ev.source !== frame.contentWindow || !ev.data || ev.data.type !== 'ready') return;
          window.removeEventListener('message', on);
          clearTimeout(t);
          resolve();
        }
        window.addEventListener('message', on);
      });
      document.body.appendChild(rFrame);
    }
    return rReady;
  }
  async function runR(code, tests, ms) {
    try { await rBridge(); } catch (e) { killR(); return { error: e.message, tests: [], lint: [] }; }
    const frame = rFrame;
    return new Promise((resolve) => {
      const id = ++runSeq;
      const timer = setTimeout(() => { window.removeEventListener('message', on); killR(); resolve({ error: 'Timeout: eksekusi R melebihi ' + Math.round(ms / 1000) + ' detik.', tests: [], lint: [] }); }, ms + 5000);
      function on(ev) {
        if (ev.source !== frame.contentWindow) return;
        const m = ev.data;
        if (!m || m.type !== 'result' || m.id !== id) return;
        window.removeEventListener('message', on);
        clearTimeout(timer);
        loaded.r = m.loaded === true;
        resolve(m.result && typeof m.result === 'object' ? m.result : { error: 'Hasil tidak valid', tests: [] });
      }
      window.addEventListener('message', on);
      frame.contentWindow.postMessage({ type: 'run', id, code, tests, ms }, '*');
    });
  }
  async function execute(ch, code) {
    if (ch.sim) {
      const w = new Worker('/js/workers/sim-worker.js');
      const r = await runWith(w, { type: 'run', code, level: ch.sim }, 25000, () => {});
      w.terminate();
      return r;
    }
    if (ch.lang === 'javascript') {
      const w = new Worker('/js/workers/js-worker.js');
      const r = await runWith(w, { type: 'run', code, tests: ch.tests }, 12000, () => {});
      w.terminate();
      return r;
    }
    const lang = ch.lang;
    if (lang === 'r') return runR(code, ch.tests, loaded.r ? 45000 : 240000);
    const first = !loaded[lang];
    const ms = { python: first ? 150000 : 30000, r: first ? 240000 : 45000, sql: first ? 60000 : 15000 }[lang];
    const payload = lang === 'sql'
      ? { type: 'run', code, setup: ch.setup, ref: ch.ref, checks: ch.sqlChecks || [] }
      : { type: 'run', code, tests: ch.tests, forbid: ch.forbid || [], pkgs: ch.pkgs || [] };
    const r = await runWith(persistent(lang), payload, ms, () => { workers[lang] = null; loaded[lang] = false; });
    if (!/^Timeout|^Worker gagal/.test(r.error || '')) loaded[lang] = true;
    return r;
  }

  /* ---------- router ---------- */
  const VIEWS = ['beranda', 'peta', 'penempatan', 'skor', 'pengingat', 'akun'];
  let currentView = 'beranda';
  let currentCh = null;
  function route() {
    const h = location.hash.replace(/^#/, '');
    let view = VIEWS.includes(h) ? h : 'beranda';
    currentCh = null;
    if (h.startsWith('c-') && BYID.has(h.slice(2))) { view = 'tantangan'; currentCh = BYID.get(h.slice(2)); }
    currentView = view;
    for (const sec of $$('.view')) sec.hidden = sec.dataset.view !== view;
    for (const a of $$('[data-nav]')) {
      if (a.dataset.nav === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
    render();
    window.scrollTo(0, 0);
  }
  function render() {
    if (currentView === 'beranda') renderHome();
    else if (currentView === 'peta') renderMap();
    else if (currentView === 'tantangan') renderChallenge();
    else if (currentView === 'penempatan') renderPlacement();
    else if (currentView === 'skor') renderScore();
    else if (currentView === 'pengingat') renderReminder();
    else if (currentView === 'akun') renderAccount();
  }

  const tierPill = (t) => '<span class="tierpill" data-t="' + t + '">T' + t + '</span>';

  /* ---------- beranda ---------- */
  function ladderSVG() {
    const langs = Object.keys(LANGS);
    const W = 420, H = 300, colW = W / langs.length, stepH = 42, base = 250;
    let g = '';
    langs.forEach((l, i) => {
      const x = i * colW + 14, w = colW - 28;
      const ls = langStats(l);
      for (let t = 1; t <= 5; t++) {
        const list = CH.filter((c) => c.lang === l && c.tier === t);
        const y = base - t * stepH;
        const inset = (t - 1) * 5;
        if (!list.length) {
          g += '<rect x="' + (x + inset) + '" y="' + (y + 4) + '" width="' + (w - 2 * inset) + '" height="' + (stepH - 8) + '" rx="4" fill="none" stroke="var(--line)" stroke-dasharray="3 4"/>';
          continue;
        }
        const max = list.reduce((s, c) => s + maxOf(c), 0);
        const got = list.reduce((s, c) => s + (state.best[c.id]?.s || 0), 0);
        const fw = (w - 2 * inset) * (got / max);
        g += '<rect x="' + (x + inset) + '" y="' + (y + 4) + '" width="' + (w - 2 * inset) + '" height="' + (stepH - 8) + '" rx="4" fill="var(--panel2)"/>';
        if (fw > 0) g += '<rect x="' + (x + inset) + '" y="' + (y + 4) + '" width="' + fw.toFixed(1) + '" height="' + (stepH - 8) + '" rx="4" fill="var(--accent)"/>';
        g += '<text x="' + (x + inset + 6) + '" y="' + (y + stepH / 2 + 5) + '" font-size="13" font-weight="700" fill="' + (got / max > 0.25 ? '#fff' : 'var(--muted)') + '">T' + t + '</text>';
      }
      g += '<text x="' + (x + w / 2) + '" y="' + (base + 22) + '" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">' + esc(LANGS[l]) + '</text>';
      g += '<text x="' + (x + w / 2) + '" y="' + (base + 40) + '" text-anchor="middle" font-size="13" fill="var(--muted)">' + pct(ls.mastery) + '</text>';
    });
    g += '<rect x="0" y="' + base + '" width="' + W + '" height="3" fill="var(--ink)"/>';
    return '<svg class="ladder" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Tangga tier per bahasa: bagian terisi menunjukkan skor yang sudah dikuasai">' + g + '</svg>';
  }
  function renderHome() {
    const rec = recommendations(4);
    const next = rec[0];
    const r = rating();
    const certified = [1, 2, 3, 4, 5].filter((t) => tierStats(t).certified).length;
    const solved = CH.filter((c) => (state.best[c.id]?.s || 0) >= 0.9 * maxOf(c)).length;
    const act = activityByDay();
    let heat = '';
    const start = new Date(Date.now() - (7 * 18 - 1) * DAY);
    start.setDate(start.getDate() - start.getDay());
    for (let d = new Date(start); d <= new Date(); d = new Date(d.getTime() + DAY)) {
      const v = act[today(d)] || 0;
      const l = v === 0 ? 0 : v < 15 ? 1 : v < 30 ? 2 : v < 60 ? 3 : 4;
      heat += '<i data-l="' + l + '" title="' + esc(today(d) + ': ' + v + ' menit') + '"></i>';
    }
    const bars = Object.keys(LANGS).map((l) => {
      const s = langStats(l);
      const fw = s.mastery * s.fresh;
      return '<div class="bar"><span>' + esc(LANGS[l]) + ' <span class="small">' + (s.tierReached ? 'T' + s.tierReached : 'belum T1') + '</span></span><span class="track"><span class="fill" style="width:' + (s.mastery * 100).toFixed(1) + '%"></span><span class="fresh" style="left:' + (fw * 100).toFixed(1) + '%;width:' + ((s.mastery - fw) * 100).toFixed(1) + '%"></span></span><span class="v">' + pct(s.mastery) + '</span></div>';
    }).join('');
    const placementNote = state.placement
      ? 'Tes penempatan merekomendasikan mulai dari <b>Tier ' + startTier() + ' — ' + esc(TIERS[startTier()].name) + '</b>.'
      : 'Belum tahu mulai dari mana? <a href="#penempatan">Ikuti tes penempatan 15 soal</a> (±8 menit).';
    $('#v-beranda').innerHTML =
      '<div class="hero">' +
        '<div class="continue">' +
          '<span class="eyebrow">' + (state.attempts.length ? 'Lanjutkan dari sini' : 'Mulai dari sini') + '</span>' +
          (next ? '<h1>' + esc(next.title) + '</h1><div class="meta"><span class="tag">' + esc(LANGS[next.lang]) + '</span><span class="tag">' + esc(TRACKS[next.track]) + '</span><span class="tag">Tier ' + next.tier + ' · ' + esc(TIERS[next.tier].name) + '</span><span class="tag">±' + next.minutes + ' menit</span></div><p>' + esc(next.kasus) + '</p><a class="btn primary" href="#c-' + esc(next.id) + '">Buka tantangan</a>'
            : '<h1>Semua tantangan sudah dikuasai</h1><p>Ulangi tantangan lama untuk menjaga kebugaran skill.</p>') +
          '<svg class="spark" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="70" fill="none" stroke="var(--accent)" stroke-width="16" stroke-dasharray="40 18"/><circle cx="100" cy="100" r="34" fill="var(--accent)"/></svg>' +
        '</div>' +
        '<div><div class="rating"><span class="big num">' + fmt(r) + '</span><span><span class="lbl">Tempa Rating</span><br><span class="small">Skor terbaik × kebugaran per bahasa. Turun pelan bila tidak berlatih.</span></span></div>' + ladderSVG() + '</div>' +
      '</div>' +
      '<div class="stats">' +
        '<div class="stat"><span class="num">' + streak() + '</span><span>hari beruntun</span></div>' +
        '<div class="stat"><span class="num">' + fmt(weekMinutes()) + '</span><span>menit ngoding, 7 hari</span></div>' +
        '<div class="stat"><span class="num">' + solved + '/' + CH.length + '</span><span>tantangan dikuasai (≥ 90%)</span></div>' +
        '<div class="stat"><span class="num">' + certified + '/5</span><span>tier tersertifikasi</span></div>' +
      '</div>' +
      '<div class="grid2">' +
        '<div><h2>Penguasaan per bahasa</h2><p class="small">Arsiran = bagian yang "berkarat" karena lama tidak latihan (kebugaran meluruh setengah tiap 30 hari, minimum 35%).</p><div class="bars">' + bars + '</div>' +
          '<h3 style="margin-top:26px">Aktivitas 18 minggu</h3><div class="heat" aria-label="Kalender aktivitas">' + heat + '</div></div>' +
        '<div><h2>Berikutnya</h2><p class="small">' + placementNote + '</p><div class="next-list">' +
          rec.map((c) => '<a class="next" href="#c-' + esc(c.id) + '">' + tierPill(c.tier) + '<span><b>' + esc(c.title) + '</b><br><span class="small">' + esc(LANGS[c.lang] + ' · ' + TRACKS[c.track]) + '</span></span><span class="small">' + (state.best[c.id] ? fmt(state.best[c.id].s) + '/' + maxOf(c) : maxOf(c) + ' poin') + '</span></a>').join('') +
        '</div>' +
        '<div class="card flat poster" style="margin-top:22px"><img src="/img/hero-canva.png" width="198" height="112" alt="Ilustrasi bengkel tempa: palu, kode, mobil di lintasan dan jaringan neural"><div><b>Cara pakai</b><p class="small" style="margin:.3em 0 0">Kerjakan tanpa AI dulu, jalankan tes, lalu bandingkan dengan solusi referensi. Petunjuk mengurangi skor 15% per petunjuk; membuka solusi memotong skor menjadi 30%.</p></div></div>' +
        '</div>' +
      '</div>';
  }

  /* ---------- peta skill ---------- */
  let mapLang = 'all';
  function renderMap() {
    const start = startTier();
    const chips = ['all', ...Object.keys(LANGS)].map((l) => '<button class="chip" type="button" data-act="maplang" data-v="' + l + '" aria-pressed="' + (mapLang === l) + '">' + (l === 'all' ? 'Semua bahasa' : esc(LANGS[l])) + '</button>').join('');
    let grid = '<div></div>' + [1, 2, 3, 4, 5].map((t) => '<div class="hd">Tier ' + t + ' · ' + esc(TIERS[t].name) + '<small>' + esc(TIERS[t].sub) + ' · ' + BASE[t] + ' poin</small></div>').join('');
    for (const tk of Object.keys(TRACKS)) {
      const inTrack = CH.filter((c) => c.track === tk && (mapLang === 'all' || c.lang === mapLang));
      if (!inTrack.length) continue;
      grid += '<div class="tk">' + esc(TRACKS[tk]) + '<br><span class="small">' + pct(trackMastery(tk)) + ' dikuasai</span></div>';
      for (let t = 1; t <= 5; t++) {
        grid += '<div class="cell">' + inTrack.filter((c) => c.tier === t).map((c) => {
          const b = state.best[c.id];
          const st = b ? (b.s >= 0.9 * maxOf(c) ? 'done' : 'part') : 'none';
          const rec = !b && c.tier === start ? 1 : 0;
          return '<a class="cbox" href="#c-' + esc(c.id) + '" data-state="' + st + '" data-rec="' + rec + '"><span class="l"><span>' + esc(LANGS[c.lang]) + ' · T' + c.tier + '</span><span>' + (b ? fmt(b.s) + '/' + maxOf(c) : '±' + c.minutes + 'm') + '</span></span>' + esc(c.title) + '</a>';
        }).join('') + '</div>';
      }
    }
    $('#v-peta').innerHTML = '<h1>Peta skill</h1><p class="lead">' + CH.length + ' tantangan bertier dengan kasus nyata. Garis hijau = dikuasai (≥ 90%), oranye = sebagian, garis putus-putus = rekomendasi tier awalmu (Tier ' + start + ').</p>' +
      '<div class="filters"><div class="chips">' + chips + '</div></div><div class="mapgrid">' + grid + '</div>';
  }

  /* ---------- tantangan ---------- */
  let chTab = 'brief';
  let lastResult = null;
  let simAnim = null;
  let lastInput = 0;
  const draftKey = (id) => 'tempa:draft:' + id;
  function renderChallenge() {
    const c = currentCh;
    if (!c) return;
    if (simAnim) { cancelAnimationFrame(simAnim.raf); simAnim = null; }
    lastResult = null;
    chTab = 'brief';
    const b = state.best[c.id];
    const code = lsGet(draftKey(c.id)) ?? c.starter;
    $('#v-tantangan').innerHTML =
      '<div class="ch-head"><div><div class="crumbs"><a href="#peta">Peta skill</a><span>/</span><span>' + esc(TRACKS[c.track]) + '</span>' + tierPill(c.tier) + '<span>' + esc(LANGS[c.lang]) + '</span><span>±' + c.minutes + ' menit</span></div><h1>' + esc(c.title) + '</h1></div>' +
      '<div class="small" id="ch-best">' + (b ? 'Skor terbaik <b class="num">' + fmt(b.s) + '</b> / ' + maxOf(c) : 'Maksimum ' + maxOf(c) + ' poin') + '</div></div>' +
      '<div class="ch"><div>' +
        '<div class="tabs" role="tablist">' + [['brief', 'Tugas'], ['konsep', 'Konsep terkini'], ['standar', 'Standar industri'], ['petunjuk', 'Petunjuk'], ['solusi', 'Solusi referensi']]
          .map(([k, l]) => '<button type="button" role="tab" data-act="tab" data-v="' + k + '" aria-selected="' + (k === chTab) + '">' + l + '</button>').join('') + '</div>' +
        '<div id="ch-panel" class="prose"></div>' +
      '</div><div>' +
        '<div class="editor"><div class="gutter" id="gutter" aria-hidden="true"></div><textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Editor kode"></textarea></div>' +
        '<div class="toolbar"><button class="btn primary" type="button" data-act="run" id="run-btn">Jalankan tes</button><span class="kbd">Ctrl/⌘ + Enter</span><span class="sp"></span><button class="btn ghost" type="button" data-act="reset">Reset ke starter</button></div>' +
        '<div id="run-status" class="small"></div>' +
        (c.sim ? '<div class="fig" id="simfig"><canvas id="simcv"></canvas></div><div class="simbar" id="simbar"></div>' : '') +
        '<div class="result" id="result"></div>' +
      '</div></div>';
    const ta = $('#code');
    ta.value = code;
    updateGutter();
    renderPanel();
    if (c.sim) drawSim(null);
    if (c.lang === 'python' && !loaded.python) warm('python');
  }
  function warm(lang) {
    const w = persistent(lang);
    const id = ++runSeq;
    w.onmessage = (ev) => { if (ev.data && ev.data.type === 'ready') loaded[lang] = true; };
    w.postMessage({ type: 'warm', id });
  }
  function renderPanel() {
    const c = currentCh;
    const p = $('#ch-panel');
    if (!p) return;
    $$('.tabs button').forEach((btn) => btn.setAttribute('aria-selected', String(btn.dataset.v === chTab)));
    if (chTab === 'brief') {
      p.innerHTML = '<p class="kasus">' + rich(c.kasus) + '</p>' + c.brief.map((x) => '<p>' + rich(x) + '</p>').join('') +
        (c.forbid && c.forbid.length ? '<p class="small">Mode from-scratch: import ' + c.forbid.map((f) => '<code>' + esc(f) + '</code>').join(', ') + ' akan ditolak.</p>' : '');
    } else if (chTab === 'konsep') {
      p.innerHTML = '<ul>' + c.konsep.map((x) => '<li>' + rich(x) + '</li>').join('') + '</ul>';
    } else if (chTab === 'standar') {
      p.innerHTML = '<p>Kriteria penerimaan yang dipakai seperti di proyek klien:</p><ul>' + c.standar.map((x) => '<li>' + rich(x) + '</li>').join('') + '</ul>' +
        '<p class="small">Skor = ' + BASE[c.tier] + ' × (rasio tes lulus)² × faktor petunjuk × faktor kualitas kode (lint) × faktor solusi.</p>';
    } else if (chTab === 'petunjuk') {
      const used = state.hints[c.id] || 0;
      p.innerHTML = '<p class="small">Setiap petunjuk yang dibuka mengurangi skor maksimum 15% (batas bawah 55%).</p><div class="hintlist">' +
        c.hints.slice(0, used).map((h, i) => '<div class="hint"><b>Petunjuk ' + (i + 1) + '.</b> ' + rich(h) + '</div>').join('') + '</div>' +
        (used < c.hints.length ? '<p><button class="btn" type="button" data-act="hint">Buka petunjuk ' + (used + 1) + ' dari ' + c.hints.length + '</button></p>' : '<p class="small">Semua petunjuk sudah dibuka.</p>');
    } else if (chTab === 'solusi') {
      const tried = state.attempts.some((a) => a.id === c.id);
      if (state.revealed[c.id]) {
        p.innerHTML = '<p class="small">Solusi referensi (lolos semua tes' + (c.lang === 'python' ? ' dan lint' : '') + '). Bandingkan desainnya dengan milikmu.</p><pre class="out" style="max-height:none"></pre>';
        p.querySelector('pre').textContent = c.ref;
      } else {
        p.innerHTML = '<p>Membuka solusi memotong skor tantangan ini menjadi 30% dari nilai normal. Saran: buka setelah lulus semua tes untuk membandingkan gaya, atau setelah benar-benar buntu.</p>' +
          (tried ? '<button class="btn" type="button" data-act="reveal">Tampilkan solusi referensi</button>' : '<p class="small">Jalankan tes minimal sekali untuk membuka opsi ini.</p>');
      }
    }
  }
  function updateGutter() {
    const ta = $('#code');
    const g = $('#gutter');
    if (!ta || !g) return;
    const n = ta.value.split('\n').length;
    let s = '';
    for (let i = 1; i <= n; i++) s += i + '\n';
    g.textContent = s;
    g.scrollTop = ta.scrollTop;
  }
  async function runCurrent() {
    const c = currentCh;
    const ta = $('#code');
    if (!c || !ta) return;
    const btn = $('#run-btn');
    const status = $('#run-status');
    btn.disabled = true;
    const needLoad = (c.lang === 'python' || c.lang === 'r' || c.lang === 'sql') && !loaded[c.lang];
    status.innerHTML = '<span class="loading"><span class="spin"></span>' + (needLoad ? esc({ python: 'Memuat Python 3.14 (Pyodide) — sekali per sesi', r: 'Memuat R (webR, ±20 MB) — sekali per sesi, bisa 30–90 detik', sql: 'Memuat SQLite WASM' }[c.lang]) + '…' : 'Menjalankan…') + '</span>';
    const t0 = performance.now();
    const res = await execute(c, ta.value);
    btn.disabled = false;
    status.textContent = 'Selesai dalam ' + ((performance.now() - t0) / 1000).toFixed(1) + ' detik.';
    res.tests = Array.isArray(res.tests) ? res.tests.filter((t) => t && typeof t === 'object').slice(0, 60) : [];
    lastResult = res;
    const sc = scoreFor(c, res);
    if (res.tests.length) {
      state.attempts.push({ id: c.id, t: Date.now(), s: sc.score, p: sc.p, n: sc.n });
      if (state.attempts.length > 400) state.attempts = state.attempts.slice(-400);
      const prev = state.best[c.id];
      const improved = !prev || sc.score > prev.s;
      if (improved) state.best[c.id] = { s: sc.score, p: sc.p, n: sc.n, at: Date.now() };
      save();
      if (improved && sc.score > 0) toast('Skor baru: ' + sc.score + ' / ' + maxOf(c) + (sc.p === sc.n ? ' — semua tes lulus!' : ''));
      const bEl = $('#ch-best');
      const b = state.best[c.id];
      if (bEl && b) bEl.innerHTML = 'Skor terbaik <b class="num">' + fmt(b.s) + '</b> / ' + maxOf(c);
    }
    renderResult(c, res, sc);
    if (c.sim && Array.isArray(res.runs)) drawSim(res);
    if (chTab === 'solusi') renderPanel();
  }
  function renderResult(c, res, sc) {
    const box = $('#result');
    let h = '';
    if (res.tests.length) {
      h += '<div class="scorebox"><span class="num">' + sc.score + '</span><b>' + sc.p + ' dari ' + sc.n + ' tes lulus</b><span class="small">' + BASE[c.tier] + ' × (' + sc.p + '/' + sc.n + ')² × ' + pct(sc.hintF) + ' petunjuk × ' + pct(sc.qualF) + ' kualitas' + (sc.revF < 1 ? ' × 30% solusi' : '') + '</span></div>';
      h += '<ul class="tests">' + res.tests.map((t) => '<li data-ok="' + (t.ok ? 1 : 0) + '"><span class="ic">' + (t.ok ? '✓' : '✗') + '</span><span>' + esc(t.name) + '</span><span class="ms">' + (typeof t.ms === 'number' && t.ms ? esc(t.ms) + ' ms' : '') + '</span>' + (t.msg ? '<span class="msg">' + esc(t.msg) + '</span>' : '') + '</li>').join('') + '</ul>';
    }
    if (res.error) h += '<div class="err">' + esc(res.error) + '</div>';
    if (Array.isArray(res.lint) && res.lint.length) {
      h += '<div><b>Catatan kualitas kode (' + res.lint.length + ')</b><ul class="lintlist">' + res.lint.slice(0, 20).map((l) => '<li>L' + esc(l.line) + ' <b>' + esc(l.code) + '</b> ' + esc(l.msg) + '</li>').join('') + '</ul></div>';
    }
    if (res.table && Array.isArray(res.table.columns)) {
      h += '<div class="scroll"><table><thead><tr>' + res.table.columns.map((x) => '<th>' + esc(x) + '</th>').join('') + '</tr></thead><tbody>' +
        res.table.values.map((row) => '<tr>' + row.map((v) => '<td>' + esc(v === null ? 'NULL' : v) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
    }
    if (res.viz && typeof res.viz === 'object') h += '<div class="fig" id="vizfig"><canvas id="vizcv"></canvas></div>';
    if (res.stdout) h += '<div><b>Output</b><pre class="out"></pre></div>';
    box.innerHTML = h;
    if (res.stdout) box.querySelector('pre.out').textContent = String(res.stdout);
    if (res.viz && typeof res.viz === 'object') drawViz(res.viz);
  }

  /* ---------- visualisasi ---------- */
  function fitCanvas(cv) {
    const r = cv.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    cv.width = Math.max(1, Math.round(r.width * dpr));
    cv.height = Math.max(1, Math.round(r.height * dpr));
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: r.width, h: r.height };
  }
  const probe = document.createElement('span');
  probe.hidden = true;
  document.body.appendChild(probe);
  // light-dark() tidak dipahami canvas: resolusikan lewat computed style
  const cssVar = (n) => { probe.style.color = 'var(' + n + ')'; return getComputedStyle(probe).color || '#888'; };
  function drawViz(v) {
    const cv = $('#vizcv');
    if (!cv) return;
    const { ctx, w, h } = fitCanvas(cv);
    const ink = cssVar('--ink'), acc = cssVar('--accent'), muted = cssVar('--muted');
    ctx.font = '12px "Instrument Sans", sans-serif';
    if (v.type === 'boxes' && Array.isArray(v.boxes)) {
      const W = num(v.w, 1, 1e5, 300), H = num(v.h, 1, 1e5, 200);
      const s = Math.min((w - 20) / W, (h - 20) / H);
      v.boxes.slice(0, 400).forEach((b) => {
        if (!Array.isArray(b)) return;
        const [x1, y1, x2, y2, sc, kept] = b.map((z) => (typeof z === 'boolean' ? z : Number(z)));
        ctx.strokeStyle = kept ? acc : muted;
        ctx.lineWidth = kept ? 3 : 1.5;
        ctx.setLineDash(kept ? [] : [5, 4]);
        ctx.strokeRect(10 + x1 * s, 10 + y1 * s, (x2 - x1) * s, (y2 - y1) * s);
        ctx.fillStyle = kept ? acc : muted;
        ctx.fillText((kept ? 'dipakai ' : '') + (Number.isFinite(sc) ? sc.toFixed(2) : ''), 12 + x1 * s, 6 + y1 * s + (kept ? 0 : (y2 - y1) * s + 16));
      });
      ctx.setLineDash([]);
      ctx.fillStyle = ink;
      ctx.fillText('Garis tebal = box dipertahankan NMS, putus-putus = disupresi', 10, h - 8);
    } else if (v.type === 'points' && Array.isArray(v.points)) {
      const pts = v.points.slice(0, 5000).filter(Array.isArray);
      const xs = pts.map((p) => Number(p[0])), ys = pts.map((p) => Number(p[1]));
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      const sx = (x) => 20 + (x - minX) / (maxX - minX || 1) * (w - 40);
      const sy = (y) => h - 20 - (y - minY) / (maxY - minY || 1) * (h - 40);
      const pal = [acc, ink, '#2f7fd9', '#1f9d6b', '#b45bd6', '#d9a72f'];
      pts.forEach((p) => { ctx.fillStyle = pal[Math.abs(Math.round(Number(p[2]) || 0)) % pal.length]; ctx.beginPath(); ctx.arc(sx(Number(p[0])), sy(Number(p[1])), 3.2, 0, 7); ctx.fill(); });
      (Array.isArray(v.centers) ? v.centers : []).slice(0, 20).forEach((c) => {
        const x = sx(Number(c[0])), y = sy(Number(c[1]));
        ctx.strokeStyle = ink; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 8, y + 8); ctx.moveTo(x + 8, y - 8); ctx.lineTo(x - 8, y + 8); ctx.stroke();
      });
    }
  }

  function drawSim(res) {
    const c = currentCh;
    const cv = $('#simcv');
    if (!cv || !c) return;
    const S = window.TempaSim;
    const L = S.LEVELS[c.sim];
    const tr = S.buildTrack(c.sim);
    const run = res && res.runs ? res.runs[0] : null;
    const frames = run && Array.isArray(run.frames) ? run.frames : [];
    let i = 0, playing = !!frames.length, speed = 1;
    const bar = $('#simbar');
    if (res && res.runs) {
      bar.innerHTML = '<button class="btn" type="button" id="sim-play">Jeda</button><button class="btn ghost" type="button" id="sim-restart">Ulang</button>' +
        '<button class="chip" type="button" data-sp="1" aria-pressed="true">1×</button><button class="chip" type="button" data-sp="2" aria-pressed="false">2×</button><button class="chip" type="button" data-sp="4" aria-pressed="false">4×</button>' +
        '<span class="small">' + esc(res.runs.map((r) => 'seed ' + r.seed + ': ' + (r.finished ? 'selesai ' + r.time + ' s' : (r.crashReason || 'tidak selesai') + ' @' + r.time + ' s')).join(' · ')) + '</span>';
      $('#sim-play').onclick = () => { playing = !playing; $('#sim-play').textContent = playing ? 'Jeda' : 'Putar'; };
      $('#sim-restart').onclick = () => { i = 0; playing = true; $('#sim-play').textContent = 'Jeda'; };
      $$('[data-sp]', bar).forEach((b) => { b.onclick = () => { speed = Number(b.dataset.sp); $$('[data-sp]', bar).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }; });
    } else {
      bar.innerHTML = '<span class="small">Level ' + c.sim + ': ' + esc(L.name) + ' · ' + L.laps + ' lap · ' + L.seeds.length + ' skenario. Jalankan tes untuk melihat replay.</span>';
    }
    const ink = cssVar('--ink'), acc = cssVar('--accent'), panel2 = cssVar('--panel2'), muted = cssVar('--muted');
    const draw = () => {
      if (!document.body.contains(cv)) return;
      const { ctx, w, h } = fitCanvas(cv);
      const s = Math.min(w / S.W, h / S.H);
      const ox = (w - S.W * s) / 2, oy = (h - S.H * s) / 2;
      const P = (x, y) => [ox + x * s, oy + y * s];
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      tr.pts.forEach((p, k) => { const [x, y] = P(p[0], p[1]); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.closePath();
      ctx.strokeStyle = panel2;
      ctx.lineWidth = L.width * s;
      ctx.stroke();
      ctx.strokeStyle = muted;
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 8]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (L.battery) {
        S.CHARGERS.forEach(([a, b]) => {
          ctx.beginPath();
          for (let k = Math.floor(a * tr.N); k <= Math.ceil(b * tr.N); k++) { const [x, y] = P(tr.pts[k % tr.N][0], tr.pts[k % tr.N][1]); if (k === Math.floor(a * tr.N)) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
          ctx.strokeStyle = '#1f9d6b'; ctx.lineWidth = L.width * s * 0.9; ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1;
        });
      }
      const [sx0, sy0] = P(tr.pts[0][0], tr.pts[0][1]);
      ctx.fillStyle = ink; ctx.fillRect(sx0 - 2, sy0 - L.width * s / 2, 4, L.width * s);
      const f = frames[Math.min(i, frames.length - 1)];
      const t = (Math.min(i, Math.max(0, frames.length - 1)) * 2) / 30;
      if (run && Array.isArray(run.obstacles)) {
        run.obstacles.forEach((o) => { const [x, y] = S.obstaclePos(o, t); const [px, py] = P(x, y); ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(px, py, o.r * s, 0, 7); ctx.fill(); });
      }
      if (f) {
        const [x, y] = P(f[0], f[1]);
        if (Array.isArray(f[5])) {
          ctx.strokeStyle = acc; ctx.globalAlpha = 0.35; ctx.lineWidth = 1;
          S.RAY_ANGLES.forEach((a, k) => { const d = f[5][k] < 0 ? 0 : f[5][k]; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(f[2] + a) * d * s, y + Math.sin(f[2] + a) * d * s); ctx.stroke(); });
          ctx.globalAlpha = 1;
        }
        ctx.save(); ctx.translate(x, y); ctx.rotate(f[2]);
        ctx.fillStyle = acc; ctx.fillRect(-11 * s * 1.4, -6 * s * 1.4, 22 * s * 1.4, 12 * s * 1.4);
        ctx.fillStyle = '#fff'; ctx.fillRect(4 * s * 1.4, -4 * s * 1.4, 5 * s * 1.4, 8 * s * 1.4);
        ctx.restore();
        ctx.fillStyle = ink; ctx.font = '600 13px "Instrument Sans", sans-serif';
        ctx.fillText('t ' + t.toFixed(1) + ' s   v ' + Math.round(f[3]) + ' px/s' + (f[4] >= 0 ? '   baterai ' + f[4].toFixed(0) + '%' : ''), 12, 20);
      }
      if (playing && frames.length) { i += speed; if (i >= frames.length) { i = frames.length - 1; playing = false; const pb = $('#sim-play'); if (pb) pb.textContent = 'Putar'; } }
      simAnim = { raf: requestAnimationFrame(draw) };
    };
    if (simAnim) cancelAnimationFrame(simAnim.raf);
    draw();
  }

  /* ---------- tes penempatan ---------- */
  let quiz = null;
  function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffled(q, idx) {
    const rnd = seeded(idx * 9973 + 17);
    const order = q.opts.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    return order;
  }
  function renderPlacement() {
    const v = $('#v-penempatan');
    if (!quiz) {
      const p = state.placement;
      v.innerHTML = '<div class="qcard"><h1>Tes penempatan</h1><p class="lead">' + PLACEMENT.length + ' soal dari Tier 1 sampai 5 (Python, JavaScript, R, SQL, ML, CV, AI engineering, kontrol). Jawab tanpa mencari di internet — tujuannya memetakan posisimu yang sebenarnya, terutama setelah lama tidak ngoding from scratch.</p>' +
        (p ? '<div class="card flat"><b>Hasil terakhir:</b> mulai dari Tier ' + p.start + ' — ' + esc(TIERS[p.start].name) + '. ' + resultTable(p) + '</div><p></p>' : '') +
        '<button class="btn primary" type="button" data-act="quiz-start">' + (p ? 'Ulangi tes' : 'Mulai tes') + '</button></div>';
      return;
    }
    if (quiz.i >= PLACEMENT.length) {
      const perTier = {}, perTrack = {};
      PLACEMENT.forEach((q, k) => {
        const ok = quiz.answers[k] === q.ans ? 1 : 0;
        perTier[q.tier] = perTier[q.tier] || [0, 0]; perTier[q.tier][0] += ok; perTier[q.tier][1]++;
        perTrack[q.track] = perTrack[q.track] || [0, 0]; perTrack[q.track][0] += ok; perTrack[q.track][1]++;
      });
      let lastPassed = 0;
      for (let t = 1; t <= 5; t++) {
        const [c, n] = perTier[t] || [0, 0];
        if (n && c / n >= 0.66) lastPassed = t; else break;
      }
      const start = clamp(lastPassed + 1, 1, 5);
      state.placement = { at: Date.now(), start, perTier, perTrack };
      save();
      quiz = null;
      const first = recommendations(1)[0];
      v.innerHTML = '<div class="qcard"><h1>Mulai dari Tier ' + start + ' — ' + esc(TIERS[start].name) + '</h1><p class="lead">Kamu lulus Tier 1–' + lastPassed + ' (ambang 66% per tier). Tantangan di bawah tier ini tetap terbuka untuk pemanasan.</p>' + resultTable(state.placement) +
        (first ? '<p></p><a class="btn primary" href="#c-' + esc(first.id) + '">Mulai: ' + esc(first.title) + '</a>' : '') + '</div>';
      return;
    }
    const q = PLACEMENT[quiz.i];
    const order = shuffled(q, quiz.i);
    const answered = quiz.answers[quiz.i] !== undefined;
    v.innerHTML = '<div class="qcard"><div class="small">Soal ' + (quiz.i + 1) + ' dari ' + PLACEMENT.length + ' · Tier ' + q.tier + ' · ' + esc(TRACKS[q.track]) + '</div><div class="progress"><i style="width:' + (quiz.i / PLACEMENT.length * 100) + '%"></i></div>' +
      '<h2>' + esc(q.q) + '</h2>' + (q.code ? '<pre class="out"></pre>' : '') +
      '<div class="qopts">' + order.map((oi) => {
        let st = '';
        if (answered) st = oi === q.ans ? 'right' : (oi === quiz.answers[quiz.i] ? 'wrong' : '');
        return '<button class="qopt" type="button" data-act="quiz-ans" data-v="' + oi + '" data-state="' + st + '"' + (answered ? ' disabled' : '') + '>' + esc(q.opts[oi]) + '</button>';
      }).join('') + '</div>' +
      (answered ? '<p class="kasus">' + esc(q.why) + '</p><button class="btn primary" type="button" data-act="quiz-next">' + (quiz.i + 1 < PLACEMENT.length ? 'Soal berikutnya' : 'Lihat hasil') + '</button>' : '') + '</div>';
    if (q.code) v.querySelector('pre.out').textContent = q.code;
  }
  function resultTable(p) {
    const rows = Object.entries(p.perTrack || {}).map(([k, [c, n]]) => '<tr><td>' + esc(TRACKS[k] || k) + '</td><td class="r">' + c + '/' + n + '</td></tr>').join('');
    const tiers = [1, 2, 3, 4, 5].map((t) => { const x = (p.perTier || {})[t] || [0, 0]; return '<tr><td>Tier ' + t + ' · ' + esc(TIERS[t].name) + '</td><td class="r">' + x[0] + '/' + x[1] + '</td></tr>'; }).join('');
    return '<div class="grid2" style="margin-top:12px"><table><thead><tr><th>Per tier</th><th class="r">Benar</th></tr></thead><tbody>' + tiers + '</tbody></table><table><thead><tr><th>Per bidang</th><th class="r">Benar</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  /* ---------- skor & riwayat ---------- */
  function renderScore() {
    const langRows = Object.keys(LANGS).map((l) => {
      const s = langStats(l);
      return '<tr><td data-l="Bahasa">' + esc(LANGS[l]) + '</td><td class="r" data-l="Skor">' + fmt(s.got) + ' / ' + fmt(s.max) + '</td><td class="r" data-l="Penguasaan">' + pct(s.mastery) + '</td><td class="r" data-l="Tier tercapai">T' + s.tierReached + '</td><td class="r" data-l="Kebugaran">' + (s.fresh ? pct(s.fresh) : '—') + '</td><td class="r" data-l="Terakhir">' + (Number.isFinite(s.days) ? Math.floor(s.days) + ' hari lalu' : 'belum') + '</td></tr>';
    }).join('');
    const tierRows = [1, 2, 3, 4, 5].map((t) => { const s = tierStats(t); return '<tr><td data-l="Tier">Tier ' + t + ' · ' + esc(TIERS[t].name) + '</td><td class="r" data-l="Skor">' + fmt(s.got) + ' / ' + fmt(s.max) + '</td><td class="r" data-l="Rasio">' + pct(s.ratio) + '</td><td data-l="Status">' + (s.certified ? '<b>Tersertifikasi</b>' : 'Butuh 70%') + '</td></tr>'; }).join('');
    const att = state.attempts.slice(-60).reverse().map((a) => {
      const c = BYID.get(a.id);
      return '<tr><td data-l="Waktu">' + esc(new Date(a.t).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })) + '</td><td data-l="Tantangan"><a href="#c-' + esc(c.id) + '">' + esc(c.title) + '</a></td><td data-l="Bahasa">' + esc(LANGS[c.lang]) + '</td><td class="r" data-l="Tes">' + a.p + '/' + a.n + '</td><td class="r" data-l="Skor">' + fmt(a.s) + '</td></tr>';
    }).join('');
    $('#v-skor').innerHTML = '<h1>Skor &amp; riwayat</h1><p class="lead">Semua angka dihitung dari hasil tes otomatis di perangkatmu. Tempa Rating saat ini <b class="num">' + fmt(rating()) + '</b>.</p>' +
      '<div class="grid2"><div><h2>Per bahasa</h2><table class="stack"><thead><tr><th>Bahasa</th><th class="r">Skor</th><th class="r">Penguasaan</th><th class="r">Tier tercapai</th><th class="r">Kebugaran</th><th class="r">Terakhir</th></tr></thead><tbody>' + langRows + '</tbody></table></div>' +
      '<div><h2>Sertifikasi tier</h2><table class="stack"><thead><tr><th>Tier</th><th class="r">Skor</th><th class="r">Rasio</th><th>Status</th></tr></thead><tbody>' + tierRows + '</tbody></table></div></div>' +
      '<h2 style="margin-top:30px">Cara skor dihitung</h2><div class="prose"><ul>' +
        '<li>Poin dasar per tier: T1 100 · T2 200 · T3 350 · T4 550 · T5 800.</li>' +
        '<li>Skor percobaan = poin dasar × (rasio tes lulus)² — kelengkapan lebih dihargai daripada lulus sebagian — × faktor petunjuk (−15% per petunjuk, minimum 55%) × faktor kualitas kode (−3% per catatan lint, maksimum −20%) × 30% bila solusi referensi sudah dibuka. Yang disimpan adalah skor terbaik.</li>' +
        '<li>Penguasaan bahasa = total skor terbaik ÷ total poin maksimum di bahasa itu. Tier tercapai = tier tertinggi yang semua tier di bawahnya sudah ≥ 60%.</li>' +
        '<li>Kebugaran = 0.5^(hari sejak latihan terakhir ÷ 30), minimum 35%. Tempa Rating = Σ skor terbaik × kebugaran bahasanya — angka ini sengaja turun bila lama tidak ngoding.</li>' +
        '<li>Sertifikasi tier: ≥ 70% dari seluruh poin tier itu di semua bahasa.</li></ul></div>' +
      '<h2 style="margin-top:30px">Riwayat percobaan</h2>' + (att ? '<div class="scroll"><table class="stack"><thead><tr><th>Waktu</th><th>Tantangan</th><th>Bahasa</th><th class="r">Tes</th><th class="r">Skor</th></tr></thead><tbody>' + att + '</tbody></table></div>' : '<p class="small">Belum ada percobaan. <a href="#peta">Pilih tantangan pertama</a>.</p>');
  }

  /* ---------- pengingat ---------- */
  const DAYN = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const ICSD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const WIND = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; if (currentView === 'pengingat') renderReminder(); });
  function startUrl() { return location.origin + '/?mulai=1'; }
  function osScripts() {
    const r = state.reminder;
    const [hh, mm] = r.time.split(':');
    const days = [...r.days].sort();
    const url = startUrl();
    return {
      win: 'schtasks /Create /F /SC WEEKLY /D ' + (days.map((d) => WIND[d]).join(',') || 'MON') + ' /ST ' + r.time + ' /TN "Tempa Belajar" /TR "explorer.exe ' + url + '"',
      mac: '(crontab -l 2>/dev/null; echo "' + Number(mm) + ' ' + Number(hh) + ' * * ' + (days.join(',') || '1') + ' open \'' + url + '\'") | crontab -',
      linux: '(crontab -l 2>/dev/null; echo "' + Number(mm) + ' ' + Number(hh) + ' * * ' + (days.join(',') || '1') + ' DISPLAY=:0 DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/$(id -u)/bus xdg-open \'' + url + '\'") | crontab -'
    };
  }
  function renderReminder() {
    const r = state.reminder;
    const perm = 'Notification' in window ? Notification.permission : 'unsupported';
    const s = osScripts();
    $('#v-pengingat').innerHTML = '<h1>Pengingat belajar</h1><p class="lead">Atur jadwal rutin. Ada tiga lapis pengingat: notifikasi saat Tempa terbuka, acara berulang di kalender laptop (.ics), dan tugas terjadwal sistem operasi yang membuka Tempa otomatis — sehingga tetap jalan walau browser tertutup.</p>' +
      '<div class="grid2"><div class="card"><h2>Jadwal</h2>' +
        '<p class="f" style="font-weight:600;margin:0 0 6px">Hari</p><div class="chips">' + DAYN.map((d, i) => '<button class="chip" type="button" data-act="rday" data-v="' + i + '" aria-pressed="' + r.days.includes(i) + '">' + d + '</button>').join('') + '</div>' +
        '<div class="row" style="margin-top:14px"><label class="f">Jam<input type="time" id="r-time" value="' + esc(r.time) + '"></label><label class="f">Durasi (menit)<input type="number" id="r-dur" min="5" max="240" step="5" value="' + r.dur + '"></label></div>' +
        '<div class="row" style="margin-top:16px"><button class="btn primary" type="button" data-act="rsave">Simpan jadwal</button>' +
        '<button class="btn" type="button" data-act="rtoggle">' + (r.enabled ? 'Matikan notifikasi' : 'Aktifkan notifikasi') + '</button></div>' +
        '<p class="small">Status notifikasi browser: <b>' + esc({ granted: 'diizinkan', denied: 'diblokir (ubah di pengaturan situs)', default: 'belum diminta', unsupported: 'tidak didukung' }[perm]) + '</b>. Notifikasi muncul selama tab atau aplikasi Tempa terbuka.</p>' +
        (installEvt ? '<p><button class="btn" type="button" data-act="install">Pasang Tempa sebagai aplikasi laptop</button></p>' : '<p class="small">Tip: pasang Tempa sebagai aplikasi (menu browser → "Install app") agar terbuka di jendela sendiri.</p>') +
      '</div><div class="card"><h2>Kalender &amp; sistem operasi</h2>' +
        '<p><button class="btn" type="button" data-act="ics">Unduh acara kalender (.ics)</button></p><p class="small">Buka file .ics dengan Google Calendar, Outlook, atau Apple Calendar: acara berulang sesuai hari &amp; jam di atas, dengan alarm 5 menit sebelumnya.</p>' +
        '<h3>Windows (Command Prompt)</h3><pre class="out" id="os-win"></pre><button class="btn ghost" type="button" data-act="copy" data-v="os-win">Salin</button>' +
        '<h3 style="margin-top:14px">macOS (Terminal)</h3><pre class="out" id="os-mac"></pre><button class="btn ghost" type="button" data-act="copy" data-v="os-mac">Salin</button>' +
        '<h3 style="margin-top:14px">Linux (Terminal)</h3><pre class="out" id="os-linux"></pre><button class="btn ghost" type="button" data-act="copy" data-v="os-linux">Salin</button>' +
        '<p class="small">Perintah di atas membuka Tempa dengan sesi fokus otomatis dimulai. Untuk menghapus: <code>schtasks /Delete /TN "Tempa Belajar" /F</code> atau <code>crontab -e</code>.</p>' +
      '</div></div>';
    $('#os-win').textContent = s.win;
    $('#os-mac').textContent = s.mac;
    $('#os-linux').textContent = s.linux;
  }
  function nextOccurrence() {
    const r = state.reminder;
    const [hh, mm] = r.time.split(':').map(Number);
    for (let k = 0; k < 8; k++) {
      const d = new Date(Date.now() + k * DAY);
      d.setHours(hh, mm, 0, 0);
      if (r.days.includes(d.getDay()) && d > new Date()) return d;
    }
    return new Date(Date.now() + DAY);
  }
  function icsText() {
    const r = state.reminder;
    const d = nextOccurrence();
    const pad = (x) => String(x).padStart(2, '0');
    const local = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
    const now = new Date();
    const stamp = now.getUTCFullYear() + pad(now.getUTCMonth() + 1) + pad(now.getUTCDate()) + 'T' + pad(now.getUTCHours()) + pad(now.getUTCMinutes()) + '00Z';
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta';
    const uid = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())) + '@tempa';
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tempa//Pengingat Belajar//ID', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:' + uid, 'DTSTAMP:' + stamp, 'DTSTART;TZID=' + tz + ':' + local, 'DURATION:PT' + r.dur + 'M',
      'RRULE:FREQ=WEEKLY;BYDAY=' + ([...r.days].sort().map((x) => ICSD[x]).join(',') || 'MO'),
      'SUMMARY:Tempa — sesi ngoding ' + r.dur + ' menit', 'DESCRIPTION:Buka ' + startUrl(), 'URL:' + startUrl(),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Waktunya ngoding', 'TRIGGER:-PT5M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
  }
  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function checkReminder() {
    const r = state.reminder;
    if (!r.enabled) return;
    const now = new Date();
    const hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    if (!r.days.includes(now.getDay()) || hm !== r.time) return;
    const firedKey = 'tempa:fired';
    if (lsGet(firedKey) === today()) return;
    lsSet(firedKey, today());
    const next = recommendations(1)[0];
    const body = 'Sesi ' + r.dur + ' menit. ' + (next ? 'Lanjut: ' + next.title : 'Pertahankan kebugaran skill.');
    toast('Waktunya ngoding! ' + body, 9000);
    if ('Notification' in window && Notification.permission === 'granted') {
      try { const n = new Notification('Tempa — waktunya ngoding', { body, icon: '/img/icon-192.png', tag: 'tempa-reminder' }); n.onclick = () => { window.focus(); location.hash = next ? 'c-' + next.id : 'beranda'; }; } catch (e) { /* sebagian browser butuh service worker */ }
    }
  }

  /* ---------- akun ---------- */
  function renderAccount() {
    const v = $('#v-akun');
    if (!account.user) {
      v.innerHTML = '<h1>Akun</h1><p class="lead">Tanpa akun pun Tempa bisa dipakai — progres disimpan di browser ini. Masuk untuk menyinkronkan progres antar perangkat.</p>' +
        '<div class="grid2"><form class="card" id="f-login" autocomplete="on"><h2>Masuk</h2><label class="f">Username<input type="text" name="username" autocomplete="username" required minlength="3" maxlength="32"></label><label class="f" style="margin-top:10px">Kata sandi<input type="password" name="password" autocomplete="current-password" required minlength="10" maxlength="128"></label><p><button class="btn primary" type="submit">Masuk</button></p><p class="small err-line" role="alert"></p></form>' +
        '<form class="card" id="f-register" autocomplete="on"><h2>Daftar</h2><label class="f">Username (huruf kecil, angka, . _ -)<input type="text" name="username" autocomplete="username" required minlength="3" maxlength="32" pattern="[a-z0-9._\\-]{3,32}"></label><label class="f" style="margin-top:10px">Kata sandi (min. 10 karakter)<input type="password" name="password" autocomplete="new-password" required minlength="10" maxlength="128"></label><label class="f" style="margin-top:10px">Kode undangan (jika diminta)<input type="text" name="code" autocomplete="off" maxlength="64"></label><p><button class="btn primary" type="submit">Buat akun</button></p><p class="small err-line" role="alert"></p></form></div>' + dataTools();
      return;
    }
    v.innerHTML = '<h1>Akun: ' + esc(account.user) + '</h1><p class="lead">Progres tersinkron otomatis' + (account.lastSync ? ' — terakhir ' + esc(new Date(account.lastSync).toLocaleTimeString('id-ID')) : '') + '.' + (account.error ? ' <b>Gagal sinkron:</b> ' + esc(account.error) : '') + '</p>' +
      '<div class="row"><button class="btn" type="button" data-act="sync">Sinkronkan sekarang</button><button class="btn ghost" type="button" data-act="logout">Keluar</button></div>' + dataTools();
  }
  function dataTools() {
    return '<h2 style="margin-top:30px">Data progres</h2><div class="row"><button class="btn" type="button" data-act="export">Ekspor JSON</button><label class="btn" for="imp">Impor JSON</label><input type="file" id="imp" accept="application/json,.json" hidden>' +
      '<button class="btn ghost" type="button" data-act="wipe">Hapus semua progres di perangkat ini</button></div><p class="small" id="wipe-note"></p>';
  }
  async function submitAuth(form, kind) {
    const fd = new FormData(form);
    const body = { username: String(fd.get('username') || '').trim().toLowerCase(), password: String(fd.get('password') || ''), code: String(fd.get('code') || '') };
    const line = form.querySelector('.err-line');
    line.textContent = '';
    form.querySelector('button[type=submit]').disabled = true;
    try {
      const me = await api(kind === 'login' ? '/api/login' : '/api/register', { method: 'POST', body });
      account.user = me.username;
      $('#nav-akun').textContent = account.user;
      toast(kind === 'login' ? 'Berhasil masuk.' : 'Akun dibuat. Progres lokal disinkronkan.');
      await pullSync();
      renderAccount();
    } catch (e) {
      line.textContent = e.message;
    } finally {
      const b = form.querySelector('button[type=submit]');
      if (b) b.disabled = false;
    }
  }

  /* ---------- sesi fokus & pelacak aktivitas ---------- */
  let focus = null;
  function setFocus(on) {
    const btn = $('#focus-btn');
    if (on && !focus) focus = { start: Date.now(), notified: false };
    if (!on) focus = null;
    btn.setAttribute('aria-pressed', String(!!focus));
    updateFocusLabel();
  }
  function updateFocusLabel() {
    const el = $('#focus-label');
    if (!focus) { el.textContent = 'Mulai sesi fokus'; return; }
    const sec = Math.floor((Date.now() - focus.start) / 1000);
    el.textContent = 'Fokus ' + String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0') + ' / ' + state.reminder.dur + 'm';
    if (!focus.notified && sec >= state.reminder.dur * 60) {
      focus.notified = true;
      toast('Sesi fokus ' + state.reminder.dur + ' menit selesai. Istirahat sebentar, lalu catat apa yang kamu pelajari.', 9000);
    }
  }
  let minuteTick = 0;
  setInterval(() => {
    updateFocusLabel();
    minuteTick++;
    if (minuteTick % 60 === 0) {
      const coding = currentView === 'tantangan' && document.visibilityState === 'visible' && Date.now() - lastInput < 120000;
      if (focus || coding) {
        const d = today();
        state.days[d] = Math.min(1440, (state.days[d] || 0) + 1);
        lsSet(KEY, JSON.stringify(state));
        if (minuteTick % 600 === 0) save();
      }
    }
    if (minuteTick % 20 === 0) checkReminder();
  }, 1000);

  /* ---------- event (delegasi) ---------- */
  document.addEventListener('click', async (e) => {
    const t = e.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act;
    const c = currentCh;
    if (act === 'maplang') { mapLang = t.dataset.v; renderMap(); }
    else if (act === 'tab') { chTab = t.dataset.v; renderPanel(); }
    else if (act === 'run') runCurrent();
    else if (act === 'reset' && c) {
      if (t.dataset.confirm !== '1') { t.dataset.confirm = '1'; t.textContent = 'Klik lagi untuk menimpa kode'; setTimeout(() => { t.dataset.confirm = ''; t.textContent = 'Reset ke starter'; }, 3000); return; }
      $('#code').value = c.starter; lsSet(draftKey(c.id), c.starter); updateGutter(); t.dataset.confirm = ''; t.textContent = 'Reset ke starter';
    }
    else if (act === 'hint' && c) { state.hints[c.id] = Math.min(c.hints.length, (state.hints[c.id] || 0) + 1); save(); renderPanel(); }
    else if (act === 'reveal' && c) { state.revealed[c.id] = true; save(); renderPanel(); }
    else if (act === 'quiz-start') { quiz = { i: 0, answers: {} }; renderPlacement(); }
    else if (act === 'quiz-ans' && quiz) { quiz.answers[quiz.i] = Number(t.dataset.v); renderPlacement(); }
    else if (act === 'quiz-next' && quiz) { quiz.i++; renderPlacement(); }
    else if (act === 'rday') { const d = Number(t.dataset.v); const r = state.reminder; r.days = r.days.includes(d) ? r.days.filter((x) => x !== d) : [...r.days, d]; t.setAttribute('aria-pressed', String(r.days.includes(d))); }
    else if (act === 'rsave') {
      const time = $('#r-time').value, dur = Number($('#r-dur').value);
      if (/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) state.reminder.time = time;
      if (Number.isFinite(dur)) state.reminder.dur = clamp(Math.round(dur), 5, 240);
      state.reminder.updatedAt = Date.now(); save(); renderReminder(); toast('Jadwal disimpan. Perbarui juga file .ics / tugas terjadwal bila sudah dipasang.');
    }
    else if (act === 'rtoggle') {
      if (!state.reminder.enabled && 'Notification' in window && Notification.permission === 'default') {
        try { await Notification.requestPermission(); } catch (err) { /* abaikan */ }
      }
      state.reminder.enabled = !state.reminder.enabled; state.reminder.updatedAt = Date.now(); save(); renderReminder();
    }
    else if (act === 'ics') download('tempa-pengingat.ics', icsText(), 'text/calendar');
    else if (act === 'install' && installEvt) { installEvt.prompt(); installEvt = null; }
    else if (act === 'copy') {
      const el = document.getElementById(t.dataset.v);
      try { await navigator.clipboard.writeText(el.textContent); toast('Disalin.'); } catch (err) { toast('Gagal menyalin — pilih teks secara manual.'); }
    }
    else if (act === 'sync') { await pullSync(); renderAccount(); }
    else if (act === 'logout') { try { await api('/api/logout', { method: 'POST' }); } catch (err) { /* tetap keluar lokal */ } account.user = null; $('#nav-akun').textContent = 'Akun'; renderAccount(); }
    else if (act === 'export') download('tempa-progres-' + today() + '.json', JSON.stringify(state, null, 2), 'application/json');
    else if (act === 'wipe') {
      if (t.dataset.confirm !== '1') { t.dataset.confirm = '1'; t.textContent = 'Yakin? Klik lagi untuk menghapus'; $('#wipe-note').textContent = 'Tindakan ini menghapus progres di browser ini (ekspor dulu bila perlu).'; setTimeout(() => { if (t.isConnected) { t.dataset.confirm = ''; t.textContent = 'Hapus semua progres di perangkat ini'; } }, 4000); return; }
      state = DEF(); lsSet(KEY, JSON.stringify(state)); toast('Progres lokal dihapus.'); renderAccount();
    }
  });
  $('#focus-btn').addEventListener('click', () => setFocus(!focus));
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (f.id === 'f-login' || f.id === 'f-register') { e.preventDefault(); submitAuth(f, f.id === 'f-login' ? 'login' : 'register'); }
  });
  document.addEventListener('change', async (e) => {
    if (e.target.id !== 'imp') return;
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 512 * 1024) { toast('File terlalu besar (maks. 512 KB).'); return; }
    const data = safeParse(await file.text());
    if (!data) { toast('File bukan JSON yang valid.'); return; }
    state = merge(state, sanitize(data));
    save();
    toast('Progres diimpor dan digabung.');
    render();
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'code' && currentCh) {
      lastInput = Date.now();
      updateGutter();
      lsSet(draftKey(currentCh.id), e.target.value.slice(0, 200000));
    }
  });
  document.addEventListener('scroll', (e) => { if (e.target.id === 'code') updateGutter(); }, true);
  document.addEventListener('keydown', (e) => {
    const ta = e.target;
    if (ta.id !== 'code') return;
    lastInput = Date.now();
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runCurrent(); return; }
    const indent = currentCh && currentCh.lang === 'python' ? '    ' : '  ';
    const { selectionStart: s, selectionEnd: en, value: v } = ta;
    if (e.key === 'Tab' && !e.altKey) {
      if (e.shiftKey) {
        e.preventDefault();
        const ls = v.lastIndexOf('\n', s - 1) + 1;
        const re = new RegExp('^( {1,' + indent.length + '}|\\t)');
        const m = v.slice(ls).match(re);
        if (m) { ta.setRangeText('', ls, ls + m[0].length, 'end'); ta.selectionStart = ta.selectionEnd = Math.max(ls, s - m[0].length); }
      } else if (s === en) {
        e.preventDefault();
        ta.setRangeText(indent, s, en, 'end');
      }
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const ls = v.lastIndexOf('\n', s - 1) + 1;
      const line = v.slice(ls, s);
      let pad = line.match(/^\s*/)[0];
      if (/[:{[(]\s*$/.test(line)) pad += indent;
      ta.setRangeText('\n' + pad, s, en, 'end');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
  window.addEventListener('resize', () => { if (lastResult && lastResult.viz) drawViz(lastResult.viz); });

  /* ---------- boot ---------- */
  window.addEventListener('hashchange', route);
  const params = new URLSearchParams(location.search);
  if (params.get('mulai') === '1') {
    history.replaceState(null, '', '/' + location.hash);
    setFocus(true);
    toast('Sesi fokus dimulai. Selamat ngoding!');
  }
  route();
  loadMe();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
})();
