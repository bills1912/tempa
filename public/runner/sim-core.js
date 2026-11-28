/* Tempa Autopilot — mesin simulasi deterministik.
 * Dipakai di Web Worker (importScripts) dan di Node (verifikasi).
 * Koordinat layar: x ke kanan, y ke bawah. Heading bertambah = belok kanan.
 */
(function (root) {
  'use strict';

  const W = 900, H = 560, CELL = 3;
  const DT = 1 / 30;
  const RAY_ANGLES = [-60, -45, -30, -15, 0, 15, 30, 45, 60].map(d => d * Math.PI / 180);
  const RAY_MAX = 220;

  const LEVELS = {
    1: { name: 'Oval Pemanasan', laps: 1, width: 104, a: 0, b: 0, maxT: 60, sensors: 'rays',
         battery: false, noise: 0, obstacles: 0, seeds: [1], lapTime: 10, minAvg: 140 },
    2: { name: 'Sirkuit Berliku', laps: 2, width: 74, a: 0.13, b: 0.07, maxT: 80, sensors: 'full',
         battery: false, noise: 0, obstacles: 0, seeds: [1], lapTime: 12.5, rmsCte: 5 },
    3: { name: 'Manajemen Baterai', laps: 3, width: 74, a: 0.13, b: 0.07, maxT: 140, sensors: 'full',
         battery: true, noise: 0, obstacles: 0, seeds: [1], lapTime: 15 },
    4: { name: 'Sensor Bising', laps: 2, width: 70, a: 0.13, b: 0.07, maxT: 90, sensors: 'full',
         battery: false, noise: 2.5, obstacles: 0, seeds: [11, 22, 33, 44, 55], lapTime: 15, delay: 4 },
    5: { name: 'Rintangan Dinamis', laps: 2, width: 100, a: 0.11, b: 0.06, maxT: 110, sensors: 'full',
         battery: false, noise: 0.5, obstacles: 7, seeds: [7, 8, 9], lapTime: 50 }
  };

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(rng) {
    let u = 0, v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function wrap(a) {
    while (a > Math.PI) a -= 2 * Math.PI;
    while (a < -Math.PI) a += 2 * Math.PI;
    return a;
  }

  const trackCache = {};
  function buildTrack(levelId) {
    if (trackCache[levelId]) return trackCache[levelId];
    const L = LEVELS[levelId];
    const N = 360, pts = [];
    for (let i = 0; i < N; i++) {
      const th = 2 * Math.PI * i / N;
      const f = 1 + L.a * Math.sin(3 * th) + L.b * Math.cos(5 * th + 0.6);
      pts.push([450 + 330 * f * Math.cos(th), 280 + 200 * f * Math.sin(th)]);
    }
    const head = [], cum = [0];
    for (let i = 0; i < N; i++) {
      const p = pts[i], q = pts[(i + 1) % N];
      head.push(Math.atan2(q[1] - p[1], q[0] - p[0]));
      if (i > 0) cum.push(cum[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]));
    }
    const gw = Math.ceil(W / CELL), gh = Math.ceil(H / CELL);
    const grid = new Uint8Array(gw * gh);
    const half = L.width / 2;
    for (let gy = 0; gy < gh; gy++) {
      for (let gx = 0; gx < gw; gx++) {
        const x = gx * CELL + CELL / 2, y = gy * CELL + CELL / 2;
        let best = 1e9;
        for (let i = 0; i < N; i++) {
          const p = pts[i], q = pts[(i + 1) % N];
          const dx = q[0] - p[0], dy = q[1] - p[1];
          let t = ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy);
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = p[0] + t * dx - x, ey = p[1] + t * dy - y;
          const d = ex * ex + ey * ey;
          if (d < best) best = d;
        }
        grid[gy * gw + gx] = Math.sqrt(best) <= half ? 1 : 0;
      }
    }
    const tr = { pts, head, grid, gw, gh, N, half, length: cum[N - 1] };
    trackCache[levelId] = tr;
    return tr;
  }

  function onRoad(tr, x, y) {
    const gx = Math.floor(x / CELL), gy = Math.floor(y / CELL);
    if (gx < 0 || gy < 0 || gx >= tr.gw || gy >= tr.gh) return false;
    return tr.grid[gy * tr.gw + gx] === 1;
  }

  // titik terdekat di sekitar indeks terakhir (pencarian lokal)
  function locate(tr, x, y, hint) {
    let bi = hint, bd = 1e18;
    for (let k = -25; k <= 25; k++) {
      const i = (hint + k + tr.N) % tr.N;
      const p = tr.pts[i];
      const d = (p[0] - x) ** 2 + (p[1] - y) ** 2;
      if (d < bd) { bd = d; bi = i; }
    }
    const p = tr.pts[bi], q = tr.pts[(bi + 1) % tr.N];
    const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
    const tx = dx / len, ty = dy / len;
    const cte = (x - p[0]) * (-ty) + (y - p[1]) * tx; // >0: kanan garis tengah
    return { i: bi, cte };
  }

  function curvatureAhead(tr, i, ahead) {
    const step = Math.max(1, Math.round(ahead / (tr.length / tr.N)));
    const a = tr.head[i], b = tr.head[(i + step) % tr.N];
    return wrap(b - a) / ahead; // rad per px, >0: belok kanan
  }

  function makeObstacles(L, tr, rng) {
    const obs = [];
    for (let k = 0; k < L.obstacles; k++) {
      const i = Math.floor((0.12 + 0.82 * (k + 0.5) / L.obstacles) * tr.N + (rng() - 0.5) * 12 + tr.N) % tr.N;
      const p = tr.pts[i], h = tr.head[i];
      const side = rng() < 0.5 ? -1 : 1;
      const off = side * (14 + rng() * 8);
      obs.push({ x: p[0] - Math.sin(h) * off, y: p[1] + Math.cos(h) * off, r: 13,
                 base: i, phase: rng() * 6.28, amp: 2 + rng() * 4, h });
    }
    return obs;
  }
  function obstaclePos(o, t) {
    const s = Math.sin(t * 0.9 + o.phase) * o.amp;
    return [o.x - Math.sin(o.h) * s, o.y + Math.cos(o.h) * s];
  }

  function castRay(tr, x, y, ang, obs, t) {
    const cx = Math.cos(ang), cy = Math.sin(ang);
    for (let d = 3; d <= RAY_MAX; d += 3) {
      const px = x + cx * d, py = y + cy * d;
      if (!onRoad(tr, px, py)) return d;
      for (let k = 0; k < obs.length; k++) {
        const [ox, oy] = obstaclePos(obs[k], t);
        if ((px - ox) ** 2 + (py - oy) ** 2 < obs[k].r * obs[k].r) return d;
      }
    }
    return RAY_MAX;
  }

  const CHARGERS = [[0.18, 0.25], [0.68, 0.75]];

  /**
   * simulate(levelId, makeController, seed, opts) — makeController() harus
   * mengembalikan fungsi control(sensors, mem) -> {steer, throttle}.
   */
  function simulate(levelId, control, seed, opts) {
    const L = LEVELS[levelId];
    const tr = buildTrack(levelId);
    const rng = mulberry32(seed * 7919 + levelId);
    const obs = makeObstacles(L, tr, rng);
    const every = (opts && opts.frameEvery) || 2;
    const car = { x: tr.pts[0][0], y: tr.pts[0][1], h: tr.head[0], v: 0 };
    let idx = 0, travelled = 0, battery = 100, minBattery = 100;
    let t = 0, crashed = false, crashReason = '', laps = 0, steps = 0;
    let cteSq = 0, cteN = 0, errors = 0, lastError = '';
    const lapTimes = [];
    let lapStart = 0;
    const frames = [];
    const mem = {};
    const pipe = [];
    const maxSteps = Math.round(L.maxT / DT);
    let distSum = 0;

    while (steps < maxSteps) {
      const loc = locate(tr, car.x, car.y, idx);
      // progress
      let di = loc.i - idx;
      if (di > tr.N / 2) di -= tr.N;
      if (di < -tr.N / 2) di += tr.N;
      travelled += di;
      idx = loc.i;
      const lapNow = Math.floor(travelled / tr.N);
      if (lapNow > laps) {
        laps = lapNow;
        lapTimes.push(+(t - lapStart).toFixed(2));
        lapStart = t;
        if (laps >= L.laps) break;
      }
      const progress = (((travelled % tr.N) + tr.N) % tr.N) / tr.N;
      const onCharger = L.battery && CHARGERS.some(c => progress >= c[0] && progress <= c[1]);

      // sensor
      const nz = L.noise;
      const rays = RAY_ANGLES.map(a => {
        let d = castRay(tr, car.x, car.y, car.h + a, obs, t);
        if (nz) {
          d += gauss(rng) * 6 * nz;
          if (rng() < 0.04 * nz) d = -1; // dropout
        }
        return d < 0 ? -1 : Math.max(0, Math.min(RAY_MAX, d));
      });
      const s = { rays, speed: car.v, t: +t.toFixed(3), lap: laps, progress };
      if (L.sensors === 'full') {
        s.cte = loc.cte + (nz ? gauss(rng) * 4 * nz : 0);
        s.headingError = wrap(tr.head[loc.i] - car.h) + (nz ? gauss(rng) * 0.08 * nz : 0);
        s.curvatureAhead = curvatureAhead(tr, loc.i, 60) + (nz ? gauss(rng) * 0.003 * nz : 0);
        s.trackWidth = L.width;
      }
      if (L.battery) { s.battery = +battery.toFixed(2); s.onCharger = onCharger; }

      let out;
      try {
        out = control(Object.freeze(s), mem) || {};
      } catch (e) {
        errors++; lastError = String(e && e.message || e).slice(0, 200); out = {};
      }
      let steer = Number(out.steer), thr = Number(out.throttle);
      if (!Number.isFinite(steer)) steer = 0;
      if (!Number.isFinite(thr)) thr = 0;
      steer = Math.max(-1, Math.min(1, steer));
      thr = Math.max(-1, Math.min(1, thr));
      if (L.battery && battery <= 0) thr = Math.min(thr, 0);

      // latensi aktuator (level 4): perintah setir baru berlaku beberapa langkah kemudian
      if (L.delay) { pipe.push(steer); steer = pipe.length > L.delay ? pipe.shift() : 0; }
      // fisika: model sepeda kinematik
      const delta = steer * 0.55;
      const acc = thr >= 0 ? thr * 230 : thr * 360;
      car.v += (acc - 0.35 * car.v) * DT;
      if (car.v < 0) car.v = 0;
      if (car.v > 300) car.v = 300;
      car.h = wrap(car.h + (car.v / 20) * Math.tan(delta) * DT);
      car.x += Math.cos(car.h) * car.v * DT;
      car.y += Math.sin(car.h) * car.v * DT;
      distSum += car.v * DT;

      if (L.battery) {
        const drain = (0.0009 * car.v + 0.0000075 * car.v * car.v + (thr > 0 ? 0.03 * thr : 0)) * DT * 9;
        battery -= drain;
        if (onCharger && car.v < 90) battery += 14 * DT;
        if (thr < 0 && car.v > 30) battery += 0.6 * -thr * DT; // regeneratif
        battery = Math.max(0, Math.min(100, battery));
        if (battery < minBattery) minBattery = battery;
      }

      cteSq += loc.cte * loc.cte; cteN++;
      // tabrakan
      const after = locate(tr, car.x, car.y, idx);
      if (Math.abs(after.cte) > tr.half - 7) { crashed = true; crashReason = 'Keluar lintasan'; }
      for (let k = 0; k < obs.length && !crashed; k++) {
        const [ox, oy] = obstaclePos(obs[k], t);
        if ((car.x - ox) ** 2 + (car.y - oy) ** 2 < (obs[k].r + 8) ** 2) {
          crashed = true; crashReason = 'Menabrak rintangan';
        }
      }
      if (steps % every === 0 || crashed) {
        frames.push([+car.x.toFixed(1), +car.y.toFixed(1), +car.h.toFixed(3), +car.v.toFixed(1),
                     L.battery ? +battery.toFixed(1) : -1, rays.map(r => Math.round(r))]);
      }
      t += DT; steps++;
      if (crashed) break;
      if (errors > 50) { crashReason = 'Kontroler error berulang'; crashed = true; break; }
    }
    const finished = laps >= L.laps;
    return {
      level: levelId, seed, finished, crashed, crashReason, laps, lapTimes,
      time: +t.toFixed(2), avgSpeed: +(distSum / Math.max(t, 1e-9)).toFixed(1),
      rmsCte: +Math.sqrt(cteSq / Math.max(1, cteN)).toFixed(2),
      minBattery: +minBattery.toFixed(1), batteryEmpty: L.battery && minBattery <= 0.01,
      errors, lastError, frames,
      obstacles: obs.map(o => ({ x: o.x, y: o.y, r: o.r, phase: o.phase, amp: o.amp, h: o.h }))
    };
  }

  /** Mengubah hasil simulasi menjadi daftar tes bernilai lulus/gagal. */
  function grade(levelId, results) {
    const L = LEVELS[levelId];
    const tests = [];
    const r0 = results[0];
    const add = (name, ok, msg) => tests.push({ name, ok: !!ok, msg: ok ? '' : msg });
    if (levelId === 4 || levelId === 5) {
      results.forEach(r => add(`Skenario seed ${r.seed}: ${L.laps} lap tanpa tabrakan`,
        r.finished && !r.crashed,
        r.crashed ? `${r.crashReason} pada t=${r.time}s` : `Hanya ${r.laps} lap dalam ${L.maxT}s`));
      const slow = results.filter(r => r.finished && Math.max(...r.lapTimes) > L.lapTime);
      add(`Semua lap < ${L.lapTime}s (SLA waktu)`, results.every(r => r.finished) && slow.length === 0,
        'Ada skenario yang lambat atau tidak selesai');
      return tests;
    }
    add(`Menyelesaikan ${L.laps} lap`, r0.finished, `Baru ${r0.laps} lap (t=${r0.time}s)`);
    add('Tidak keluar lintasan', !r0.crashed, `${r0.crashReason} pada t=${r0.time}s`);
    add(`Setiap lap < ${L.lapTime}s`, r0.finished && Math.max(...r0.lapTimes) <= L.lapTime,
      r0.lapTimes.length ? `Lap terlambat: ${Math.max(...r0.lapTimes)}s` : 'Belum ada lap selesai');
    if (levelId === 1) add(`Kecepatan rata-rata > ${L.minAvg} px/s`, r0.finished && r0.avgSpeed > L.minAvg,
      `Rata-rata ${r0.avgSpeed} px/s`);
    if (levelId === 2) add(`RMS cross-track error < ${L.rmsCte} px`, r0.finished && r0.rmsCte < L.rmsCte,
      `RMS CTE ${r0.rmsCte} px`);
    if (levelId === 3) add('Baterai tidak pernah habis', r0.finished && !r0.batteryEmpty,
      `Baterai minimum ${r0.minBattery}%`);
    add('Kontroler bebas exception', r0.errors === 0, `${r0.errors} error, terakhir: ${r0.lastError}`);
    return tests;
  }

  root.TempaSim = { LEVELS, W, H, CHARGERS, RAY_ANGLES, RAY_MAX, buildTrack, simulate, grade, obstaclePos };
})(typeof self !== 'undefined' ? self : globalThis);
