/* Kurikulum JavaScript, Simulasi, R, SQL + tes penempatan — Tempa. */
import type { Soal, Tantangan } from './tipe.ts';

const R = String.raw;
const C: Tantangan[] = [];

  /* ---------------- Simulasi Autopilot (JavaScript) ---------------- */
  const SIM_API: string[] = [
    'Kontroler [[control(s, mem)]] dipanggil 30× per detik dan mengembalikan [[{ steer, throttle }]] — keduanya −1..1. [[steer > 0]] = belok kanan, [[throttle < 0]] = rem. [[mem]] adalah objek milikmu yang bertahan antar langkah (untuk integral, filter, state machine).',
    '[[s.rays]]: 9 jarak (px, maks 220) ke tepi lintasan/rintangan pada sudut −60°, −45°, −30°, −15°, 0°, 15°, 30°, 45°, 60° (kiri → kanan; indeks 4 = lurus). [[s.speed]] px/s, [[s.progress]] 0..1, [[s.lap]], [[s.t]].'
  ];
  const SIM_FULL = '[[s.cte]]: cross-track error (px, > 0 berarti mobil di KANAN garis tengah). [[s.headingError]]: arah lintasan − arah mobil (rad, > 0 berarti lintasan berbelok ke kanan relatif mobil). [[s.curvatureAhead]]: kelengkungan 60 px di depan (rad/px). [[s.trackWidth]].';

  C.push({
    id: 'sim-1-oval', lang: 'javascript', track: 'sim', tier: 1, minutes: 20, sim: 1,
    title: 'Autopilot 1 — Oval: mobil tetap di jalan hanya dengan "mata"',
    kasus: 'Robot gudang/AGV paling sederhana bergerak reaktif hanya dari sensor jarak (lidar 2D), tanpa peta.',
    brief: SIM_API.concat(['Target: 1 lap tanpa keluar lintasan, lap < 10 detik, kecepatan rata-rata > 140 px/s. Di level ini hanya [[rays]] dan [[speed]] yang tersedia — tanpa cte.', 'Pikirkan: kalau ruang di kanan lebih lega daripada di kiri, ke mana mobil harus berbelok? Kapan harus mengerem?']),
    konsep: ['Kontrol reaktif (Braitenberg vehicle): perilaku cerdas muncul dari aturan sensor→aktuator sederhana.', 'Normalisasi selisih sensor kiri/kanan menjadi perintah setir proporsional.'],
    standar: ['Deterministik', 'Bebas exception', 'Memenuhi SLA waktu'],
    hints: ['steer = (jumlah rays kanan − jumlah rays kiri) / konstanta', 'Gas penuh saat rays[4] (depan) panjang, rem saat pendek.'],
    starter: R`function control(s, mem) {
  const r = s.rays; // r[0] = kiri jauh ... r[4] = depan ... r[8] = kanan jauh
  // TODO: bandingkan ruang kiri vs kanan, atur gas berdasarkan jarak depan
  return { steer: 0, throttle: 0.4 };
}
`,
    ref: R`function control(s, mem) {
  const r = s.rays;
  const left = r[0] + r[1] + r[2];
  const right = r[6] + r[7] + r[8];
  const steer = (right - left) / 160;
  const throttle = r[4] > 130 ? 1 : r[4] > 80 ? 0.2 : -0.5;
  return { steer, throttle };
}
`
  });

  C.push({
    id: 'sim-2-pid', lang: 'javascript', track: 'sim', tier: 2, minutes: 30, sim: 2,
    title: 'Autopilot 2 — Sirkuit berliku: kontrol PID + feed-forward',
    kasus: 'Lane keeping assist (LKA) pada mobil komersial memakai kontrol umpan balik terhadap posisi lateral dan arah.',
    brief: SIM_API.concat([SIM_FULL, 'Target: 2 lap, setiap lap < 12.5 detik, RMS cross-track error < 5 px.', 'Gabungkan: koreksi arah (headingError), koreksi posisi (−cte), dan feed-forward dari kelengkungan. Turunkan kecepatan target di tikungan tajam.']),
    konsep: ['Controller P/PD: u = Kp·e + Kd·ė. Integral menghapus bias tapi berisiko windup.', 'Feed-forward memakai pengetahuan model (kelengkungan) sebelum error terjadi — jauh lebih halus daripada menunggu error.', 'Kecepatan target ∝ 1/kelengkungan menjaga percepatan lateral.'],
    standar: ['Tracking presisi (RMS CTE)', 'SLA waktu lap', 'Tanpa osilasi'],
    hints: ['steer ≈ 1.6·headingError − 0.05·cte + 20·curvatureAhead', 'targetSpeed ≈ 240 − 9000·|curvatureAhead|; throttle = (target − speed)/40'],
    starter: R`function control(s, mem) {
  // s.cte, s.headingError, s.curvatureAhead tersedia di level ini
  const steer = 0;
  const throttle = 0.3;
  return { steer, throttle };
}
`,
    ref: R`function control(s, mem) {
  const steer = 1.6 * s.headingError - 0.05 * s.cte + 20 * s.curvatureAhead;
  const target = 240 - 9000 * Math.abs(s.curvatureAhead);
  return { steer, throttle: (target - s.speed) / 40 };
}
`
  });

  C.push({
    id: 'sim-3-baterai', lang: 'javascript', track: 'sim', tier: 3, minutes: 35, sim: 3,
    title: 'Autopilot 3 — Agar mobil bisa berjalan terus: manajemen baterai',
    kasus: 'Armada kendaraan listrik/robot pengantar harus menyeimbangkan kecepatan layanan dengan sisa energi dan jadwal pengisian.',
    brief: SIM_API.concat([SIM_FULL, 'Baru: [[s.battery]] (0..100) dan [[s.onCharger]]. Konsumsi energi naik kuadratik terhadap kecepatan; akselerasi juga makan energi. Ada 2 zona pengisian per lap (progress 0.18–0.25 dan 0.68–0.75) yang hanya mengisi saat kecepatan < 90 px/s. Pengereman memberi sedikit energi regeneratif.', 'Target: 3 lap, baterai tidak pernah 0%, setiap lap < 15 detik. Ngebut terus = kehabisan baterai; terlalu pelan = melanggar SLA.']),
    konsep: ['Ini masalah optimasi dengan kendala (constrained optimization): minimalkan waktu dengan kendala energi.', 'Kebijakan berbasis state (state machine): mode NORMAL, CHARGE, ECO.', 'Energi kinetik ∝ v² — kecepatan sedikit lebih rendah menghemat energi secara signifikan.'],
    standar: ['Kendala energi terpenuhi', 'SLA waktu', 'Kebijakan dapat dijelaskan'],
    hints: ['Saat onCharger dan baterai < 97, turunkan target kecepatan ke ~80.', 'Bandingkan: berapa energi per lap pada 200 px/s vs 150 px/s?'],
    starter: R`function control(s, mem) {
  const steer = 1.6 * s.headingError - 0.05 * s.cte + 20 * s.curvatureAhead;
  let target = 240 - 9000 * Math.abs(s.curvatureAhead);
  // TODO: strategi energi memakai s.battery dan s.onCharger
  return { steer, throttle: (target - s.speed) / 40 };
}
`,
    ref: R`function control(s, mem) {
  const steer = 1.6 * s.headingError - 0.05 * s.cte + 20 * s.curvatureAhead;
  let target = 235 - 9000 * Math.abs(s.curvatureAhead);
  if (s.onCharger && s.battery < 97) target = 80;
  return { steer, throttle: (target - s.speed) / 40 };
}
`
  });

  C.push({
    id: 'sim-4-noise', lang: 'javascript', track: 'sim', tier: 4, minutes: 45, sim: 4,
    title: 'Autopilot 4 — Sensor bising + latensi aktuator, uji 5 skenario',
    kasus: 'Sistem kendali produksi diuji di banyak skenario acak (Monte Carlo / scenario testing) sebelum lolos sertifikasi keselamatan.',
    brief: SIM_API.concat([SIM_FULL, 'Semua sensor kini bising (Gaussian) dan ray kadang dropout (bernilai −1). Perintah setir baru berlaku 4 langkah (~0.13 s) kemudian — gain tinggi akan berosilasi.', 'Target: lulus di 5 seed berbeda, 2 lap tanpa tabrakan, setiap lap < 15 detik. Kontroler di level 2 pasti gagal di sini.']),
    konsep: ['Filter low-pass / EMA: x̂ ← x̂ + α(x − x̂). Kalman filter adalah versi optimal untuk noise Gaussian.', 'Dengan delay, kurangi gain dan andalkan feed-forward; margin fase menyusut seiring latensi.', 'Robustness > performa puncak: skor industri = performa skenario terburuk.'],
    standar: ['Lulus semua skenario', 'Stabil dengan latensi', 'Menangani nilai sensor tidak valid'],
    hints: ['Simpan state filter di mem: mem.c, mem.h, mem.k.', 'Coba α ≈ 0.6, gain heading ≈ 0.9, gain cte ≈ 0.01, feed-forward ≈ 12.'],
    starter: R`function control(s, mem) {
  // Sinyal bising! Filter dulu sebelum dipakai.
  const steer = 1.6 * s.headingError - 0.05 * s.cte + 20 * s.curvatureAhead;
  const target = 240 - 9000 * Math.abs(s.curvatureAhead);
  return { steer, throttle: (target - s.speed) / 40 };
}
`,
    ref: R`function control(s, mem) {
  const ema = (key, x, a) => {
    mem[key] = mem[key] === undefined ? x : mem[key] + a * (x - mem[key]);
    return mem[key];
  };
  const cte = ema('c', s.cte, 0.6);
  const head = ema('h', s.headingError, 0.6);
  const curv = ema('k', s.curvatureAhead, 0.6);
  const steer = 0.9 * head - 0.01 * cte + 12 * curv;
  const target = 220 - 9000 * Math.abs(curv);
  return { steer, throttle: (target - s.speed) / 40 };
}
`
  });

  C.push({
    id: 'sim-5-rintangan', lang: 'javascript', track: 'sim', tier: 5, minutes: 60, sim: 5,
    title: 'Autopilot 5 — Rintangan bergerak: penghindaran berbasis potential field',
    kasus: 'Robot otonom di area kerja dinamis (pelabuhan, gudang) harus menghindari objek bergerak hanya dari lidar, sambil tetap mengikuti rute.',
    brief: SIM_API.concat([SIM_FULL, '7 rintangan per lap bergoyang perlahan di dalam lintasan. Rays mendeteksi rintangan sama seperti tepi jalan. Tidak ada informasi posisi rintangan selain dari rays.', 'Target: 3 seed, 2 lap tanpa menabrak, setiap lap < 50 detik.']),
    konsep: ['Artificial potential field: setiap ray yang pendek menghasilkan gaya tolak ∝ 1/d; tujuan (garis tengah) menghasilkan gaya tarik.', 'Kelemahan klasik: local minima & osilasi di koridor sempit — perlu kecepatan adaptif.', 'Pendekatan modern: MPC atau RL (PPO/SAC) di simulator, tetapi baseline klasik tetap wajib sebagai pembanding & fallback keselamatan.'],
    standar: ['Nol tabrakan di semua skenario', 'Tetap memenuhi SLA', 'Fallback saat ray dropout'],
    hints: ['Ganti ray −1 dengan nilai sebelumnya (mem).', 'Gaya tolak: kiri = Σ 1/d untuk ray indeks 0–3, kanan = Σ 1/d untuk indeks 5–8; steer += G·(kiri − kanan).', 'Pelankan saat min(rays[3..5]) < 100.'],
    starter: R`function control(s, mem) {
  const steer = 1.6 * s.headingError - 0.05 * s.cte + 20 * s.curvatureAhead;
  return { steer, throttle: (150 - s.speed) / 40 };
}
`,
    ref: R`function control(s, mem) {
  mem.last = mem.last || new Array(9).fill(220);
  const r = s.rays.map((d, i) => (d < 0 ? mem.last[i] : d));
  mem.last = r;
  let left = 0;
  let right = 0;
  for (let i = 0; i < 9; i++) {
    if (i < 4) left += 1 / Math.max(r[i], 5);
    if (i > 4) right += 1 / Math.max(r[i], 5);
  }
  const front = Math.min(r[3], r[4], r[5]);
  const steer = 1.5 * s.headingError - 0.02 * s.cte + 20 * s.curvatureAhead + 20 * (left - right);
  const target = (front < 100 ? 90 : 120) - 7000 * Math.abs(s.curvatureAhead);
  return { steer, throttle: (target - s.speed) / 40 };
}
`
  });

  /* ---------------- JavaScript engineering ---------------- */
  C.push({
    id: 'js-retry-limit', lang: 'javascript', track: 'fondasi', tier: 2, minutes: 30,
    title: 'Retry dengan exponential backoff + limiter konkurensi',
    kasus: 'Klien API LLM / layanan data sering kena 429 & 503. Klien produksi harus retry cerdas dan membatasi request paralel.',
    brief: [
      '[[retry(fn, opts)]] memanggil [[fn(attempt)]] (attempt mulai 0) sampai berhasil. Opsi: [[retries=3, baseMs=100, factor=2, maxMs=2000, jitter=() => 1, sleep]]. Jeda setelah percobaan ke-k: min(maxMs, baseMs·factorᵏ) · jitter().',
      'Error dengan [[retryable === false]] langsung dilempar. Jika semua gagal, lempar error terakhir.',
      '[[pLimit(n)]] → fungsi [[limit(task)]] yang mengembalikan Promise hasil task, dengan maksimum n task berjalan bersamaan (FIFO).'
    ],
    konsep: ['Full jitter (jitter = Math.random) mencegah thundering herd saat ribuan klien retry bersamaan.', 'Hormati header Retry-After dari server bila ada.', 'Injeksi sleep membuat kode async bisa diuji tanpa menunggu waktu nyata.'],
    standar: ['Dapat diuji (DI)', 'Tidak retry error permanen', 'Konkurensi terbatas'],
    hints: ['Loop for (let attempt = 0; attempt <= retries; attempt++) dengan try/await/catch.', 'pLimit: antrean + counter active; panggil next() di finally.'],
    starter: R`async function retry(fn, opts = {}) {
  // TODO
}

function pLimit(n) {
  // TODO
}
`,
    ref: R`async function retry(fn, opts = {}) {
  const {
    retries = 3, baseMs = 100, factor = 2, maxMs = 2000,
    jitter = () => 1, sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  } = opts;
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      lastErr = err;
      if (err && err.retryable === false) throw err;
      if (attempt === retries) break;
      await sleep(Math.min(maxMs, baseMs * factor ** attempt) * jitter());
    }
  }
  throw lastErr;
}

function pLimit(n) {
  let active = 0;
  const queue = [];
  const next = () => {
    if (active >= n || queue.length === 0) return;
    active++;
    const { task, resolve, reject } = queue.shift();
    Promise.resolve().then(task).then(resolve, reject).finally(() => {
      active--;
      next();
    });
  };
  return (task) => new Promise((resolve, reject) => {
    queue.push({ task, resolve, reject });
    next();
  });
}
`,
    tests: R`
const fake = () => { const d = []; return { d, sleep: async (ms) => { d.push(ms); } }; };

test('Berhasil setelah 2 kegagalan', async () => {
  const f = fake(); const seen = [];
  const out = await retry(async (a) => { seen.push(a); if (a < 2) throw new Error('503'); return 'ok'; }, { sleep: f.sleep });
  assertEq(out, 'ok'); assertEq(seen, [0, 1, 2]); assertEq(f.d, [100, 200]);
});

test('Batas maxMs & error terakhir dilempar', async () => {
  const f = fake(); let n = 0;
  try {
    await retry(async () => { n++; throw new Error('gagal-' + n); }, { retries: 5, baseMs: 1000, factor: 3, maxMs: 5000, sleep: f.sleep });
    assert(false, 'seharusnya melempar');
  } catch (e) {
    assertEq(e.message, 'gagal-6'); assertEq(f.d, [1000, 3000, 5000, 5000, 5000]);
  }
});

test('Error non-retryable berhenti seketika', async () => {
  const f = fake(); let n = 0;
  const err = Object.assign(new Error('400'), { retryable: false });
  try { await retry(async () => { n++; throw err; }, { sleep: f.sleep }); } catch (e) { assert(e === err); }
  assertEq(n, 1); assertEq(f.d, []);
});

test('Jitter dikalikan', async () => {
  const f = fake();
  try { await retry(async () => { throw new Error('x'); }, { retries: 2, jitter: () => 0.5, sleep: f.sleep }); } catch (e) { /* ok */ }
  assertEq(f.d, [50, 100]);
});

test('pLimit: maksimum 2 paralel, urutan hasil terjaga', async () => {
  const limit = pLimit(2); let active = 0; let peak = 0;
  const task = (v, ms) => limit(async () => { active++; peak = Math.max(peak, active); await new Promise((r) => setTimeout(r, ms)); active--; return v; });
  const out = await Promise.all([task('a', 30), task('b', 10), task('c', 5), task('d', 15), task('e', 1)]);
  assertEq(out, ['a', 'b', 'c', 'd', 'e']); assertEq(peak, 2);
});

test('pLimit meneruskan rejection', async () => {
  const limit = pLimit(1);
  try { await limit(async () => { throw new Error('boom'); }); assert(false); } catch (e) { assertEq(e.message, 'boom'); }
  assertEq(await limit(async () => 7), 7);
});
`
  });

  C.push({
    id: 'js-lru-ttl', lang: 'javascript', track: 'data', tier: 2, minutes: 25,
    title: 'Cache LRU O(1) dengan TTL',
    kasus: 'Cache hasil query API wilayah/kode statistik di edge function agar latensi rendah dan biaya database turun.',
    brief: [
      '[[new LRUCache(capacity, { ttlMs = Infinity, now = () => Date.now() })]]. Capacity < 1 → [[RangeError]].',
      '[[get(key)]]: nilai atau undefined; menaikkan "kebaruan". Entri kedaluwarsa (now ≥ waktu simpan + ttlMs) dianggap tidak ada dan dihapus.',
      '[[set(key, value)]] menyimpan/menimpa (dan menaikkan kebaruan), mengusir entri paling lama tak dipakai bila penuh; return [[this]].',
      '[[has(key)]] TIDAK menaikkan kebaruan. [[delete(key)]]. Getter [[size]] menghitung entri yang belum kedaluwarsa.'
    ],
    konsep: ['Map di JavaScript mempertahankan urutan sisip — hapus lalu sisip ulang = pindah ke paling baru, O(1).', 'Entri tertua = map.keys().next().value.'],
    standar: ['Semua operasi O(1) amortized', 'Waktu dapat disuntik', 'Semantik has() tanpa efek samping'],
    hints: ['Simpan { value, exp } per kunci.'],
    starter: R`class LRUCache {
  constructor(capacity, { ttlMs = Infinity, now = () => Date.now() } = {}) {
    // TODO
  }
}
`,
    ref: R`class LRUCache {
  constructor(capacity, { ttlMs = Infinity, now = () => Date.now() } = {}) {
    if (!(capacity >= 1)) throw new RangeError('capacity minimal 1');
    this.capacity = capacity;
    this.ttlMs = ttlMs;
    this.now = now;
    this.map = new Map();
  }

  #alive(key) {
    const e = this.map.get(key);
    if (!e) return null;
    if (this.now() >= e.exp) {
      this.map.delete(key);
      return null;
    }
    return e;
  }

  get(key) {
    const e = this.#alive(key);
    if (!e) return undefined;
    this.map.delete(key);
    this.map.set(key, e);
    return e.value;
  }

  set(key, value) {
    this.map.delete(key);
    this.map.set(key, { value, exp: this.now() + this.ttlMs });
    while (this.map.size > this.capacity) this.map.delete(this.map.keys().next().value);
    return this;
  }

  has(key) {
    return this.#alive(key) !== null;
  }

  delete(key) {
    return this.map.delete(key);
  }

  get size() {
    for (const k of [...this.map.keys()]) this.#alive(k);
    return this.map.size;
  }
}
`,
    tests: R`
test('Mengusir yang paling lama tidak dipakai', () => {
  const c = new LRUCache(2);
  c.set('a', 1).set('b', 2); c.get('a'); c.set('c', 3);
  assertEq(c.get('b'), undefined); assertEq(c.get('a'), 1); assertEq(c.get('c'), 3);
});
test('has() tidak menaikkan kebaruan', () => {
  const c = new LRUCache(2);
  c.set('a', 1); c.set('b', 2); assert(c.has('a')); c.set('c', 3);
  assert(!c.has('a'), 'a seharusnya terusir');
});
test('Menimpa kunci menaikkan kebaruan', () => {
  const c = new LRUCache(2);
  c.set('a', 1); c.set('b', 2); c.set('a', 9); c.set('c', 3);
  assertEq(c.get('a'), 9); assertEq(c.get('b'), undefined);
});
test('TTL dengan jam palsu', () => {
  let t = 1000; const c = new LRUCache(5, { ttlMs: 100, now: () => t });
  c.set('x', 1); t = 1099; assertEq(c.get('x'), 1); t = 1100; assertEq(c.get('x'), undefined);
  c.set('y', 2); c.set('z', 3); t = 1250; c.set('w', 4); assertEq(c.size, 1);
});
test('Capacity tidak valid', () => {
  let ok = false; try { new LRUCache(0); } catch (e) { ok = e instanceof RangeError; } assert(ok, 'harus RangeError');
});
test('100 ribu operasi < 300 ms', () => {
  const c = new LRUCache(1000); const t0 = performance.now();
  for (let i = 0; i < 100000; i++) { c.set(i % 5000, i); c.get((i * 7) % 5000); }
  assert(performance.now() - t0 < 300, 'terlalu lambat');
});
`
  });

  C.push({
    id: 'js-json-schema', lang: 'javascript', track: 'ai', tier: 3, minutes: 45,
    title: 'Validator JSON Schema mini untuk output tool-call LLM',
    kasus: 'Agen AI mengembalikan argumen tool dalam JSON. Sebelum dieksekusi, backend wajib memvalidasi terhadap skema agar tidak ada input berbahaya/rusak.',
    brief: [
      '[[validate(schema, data)]] → array error [[{ path, keyword }]], kosong bila valid. [[path]] adalah JSON Pointer (RFC 6901): root = "", lalu "/user/email", "/tags/0"; karakter ~ dan / di-escape menjadi ~0 dan ~1.',
      'Dukung: [[type]] (string/number/integer/boolean/object/array/null, atau array tipe), [[enum]], [[minimum]], [[maximum]], [[minLength]], [[maxLength]] (hitung code point), [[pattern]], [[required]] (path = path properti yang hilang), [[properties]], [[additionalProperties: false]], [[items]], [[minItems]], [[maxItems]].',
      'Jika [[type]] gagal, laporkan satu error [[type]] dan jangan cek keyword lain di node itu.'
    ],
    konsep: ['Structured outputs & tool use pada LLM modern didefinisikan dengan JSON Schema — validasi di sisi server tetap wajib (defense in depth).', 'Array di JavaScript bertipe "object": cek Array.isArray dulu; null juga "object".', 'Panjang string Unicode: [...str].length, bukan str.length (emoji = 2 code unit).'],
    standar: ['Pointer RFC 6901', 'Tidak crash pada input aneh', 'Rekursif & tanpa state global'],
    hints: ['Buat fungsi typeOf(v) yang mengembalikan "null", "array", "integer"/"number", dst.', 'integer juga lolos untuk type "number".'],
    starter: R`function validate(schema, data) {
  const errors = [];
  // TODO
  return errors;
}
`,
    ref: R`function validate(schema, data) {
  const errors = [];
  const esc = (k) => String(k).replace(/~/g, '~0').replace(/\//g, '~1');
  const typeOk = (t, v) => {
    if (t === 'null') return v === null;
    if (t === 'array') return Array.isArray(v);
    if (t === 'object') return v !== null && typeof v === 'object' && !Array.isArray(v);
    if (t === 'integer') return Number.isInteger(v);
    if (t === 'number') return typeof v === 'number' && Number.isFinite(v);
    return typeof v === t;
  };
  const walk = (s, v, path) => {
    if (!s || typeof s !== 'object') return;
    if (s.type !== undefined) {
      const types = Array.isArray(s.type) ? s.type : [s.type];
      if (!types.some((t) => typeOk(t, v))) {
        errors.push({ path, keyword: 'type' });
        return;
      }
    }
    if (s.enum && !s.enum.some((e) => JSON.stringify(e) === JSON.stringify(v))) errors.push({ path, keyword: 'enum' });
    if (typeof v === 'number') {
      if (s.minimum !== undefined && v < s.minimum) errors.push({ path, keyword: 'minimum' });
      if (s.maximum !== undefined && v > s.maximum) errors.push({ path, keyword: 'maximum' });
    }
    if (typeof v === 'string') {
      const len = [...v].length;
      if (s.minLength !== undefined && len < s.minLength) errors.push({ path, keyword: 'minLength' });
      if (s.maxLength !== undefined && len > s.maxLength) errors.push({ path, keyword: 'maxLength' });
      if (s.pattern !== undefined && !new RegExp(s.pattern, 'u').test(v)) errors.push({ path, keyword: 'pattern' });
    }
    if (typeOk('object', v)) {
      const has = (k) => Object.prototype.hasOwnProperty.call(v, k);
      for (const k of s.required || []) {
        if (!has(k)) errors.push({ path: path + '/' + esc(k), keyword: 'required' });
      }
      const props = s.properties || {};
      for (const k of Object.keys(v)) {
        if (Object.prototype.hasOwnProperty.call(props, k)) walk(props[k], v[k], path + '/' + esc(k));
        else if (s.additionalProperties === false) errors.push({ path: path + '/' + esc(k), keyword: 'additionalProperties' });
      }
    }
    if (Array.isArray(v)) {
      if (s.minItems !== undefined && v.length < s.minItems) errors.push({ path, keyword: 'minItems' });
      if (s.maxItems !== undefined && v.length > s.maxItems) errors.push({ path, keyword: 'maxItems' });
      if (s.items) v.forEach((item, i) => walk(s.items, item, path + '/' + i));
    }
  };
  walk(schema, data, '');
  return errors;
}
`,
    tests: R`
const S = {
  type: 'object', additionalProperties: false, required: ['kode_wilayah', 'indikator', 'tahun'],
  properties: {
    kode_wilayah: { type: 'string', pattern: '^[0-9]{4}$' },
    indikator: { enum: ['ipm', 'kemiskinan', 'pdrb'] },
    tahun: { type: 'integer', minimum: 2010, maximum: 2026 },
    catatan: { type: ['string', 'null'], maxLength: 5 },
    tags: { type: 'array', maxItems: 2, items: { type: 'string', minLength: 1 } }
  }
};
const norm = (es) => es.map((e) => e.path + '|' + e.keyword).sort();

test('Data valid', () => {
  assertEq(validate(S, { kode_wilayah: '1220', indikator: 'ipm', tahun: 2025, catatan: null, tags: ['a'] }), []);
});
test('Required & additionalProperties', () => {
  assertEq(norm(validate(S, { kode_wilayah: '1220', perintah: 'rm -rf' })), ['/indikator|required', '/perintah|additionalProperties', '/tahun|required']);
});
test('Type, enum, rentang, pattern', () => {
  assertEq(norm(validate(S, { kode_wilayah: '12A0', indikator: 'gdp', tahun: 2030.5 })), ['/indikator|enum', '/kode_wilayah|pattern', '/tahun|type']);
  assertEq(norm(validate(S, { kode_wilayah: '1220', indikator: 'pdrb', tahun: 2009 })), ['/tahun|minimum']);
});
test('Array & panjang Unicode', () => {
  assertEq(norm(validate(S, { kode_wilayah: '1220', indikator: 'ipm', tahun: 2020, tags: ['', 'b', 'c'], catatan: '😀😀😀😀😀' })), ['/tags/0|minLength', '/tags|maxItems']);
});
test('Root bukan objek & null', () => {
  assertEq(norm(validate(S, [])), ['|type']);
  assertEq(norm(validate(S, null)), ['|type']);
});
test('Escape JSON Pointer', () => {
  assertEq(norm(validate({ type: 'object', properties: { 'a/b~c': { type: 'number' } } }, { 'a/b~c': 'x' })), ['/a~1b~0c|type']);
});
`
  });

  C.push({
    id: 'js-sse-parser', lang: 'javascript', track: 'ai', tier: 4, minutes: 50,
    title: 'Parser Server-Sent Events untuk streaming LLM',
    kasus: 'Respons LLM dan transport Streamable HTTP pada MCP dialirkan sebagai SSE. Potongan jaringan bisa memotong baris di tengah — parser harus tahan banting.',
    brief: [
      '[[new SSEParser(onEvent)]] dengan [[feed(chunk)]] dan [[end()]]. Ikuti aturan WHATWG: baris dipisah [[\\n]], [[\\r\\n]], atau [[\\r]]; baris diawali [[:]] adalah komentar; [[field:value]] — satu spasi setelah titik dua dibuang; baris tanpa titik dua = field dengan value kosong.',
      'Field [[data]] ditambahkan + "\\n"; [[event]] mengatur tipe; [[id]] mengatur last event id (bertahan untuk event berikutnya, abaikan jika mengandung NUL); [[retry]] hanya jika semua digit (simpan di [[this.retry]]).',
      'Baris kosong = dispatch: jika buffer data kosong, reset tanpa dispatch; selain itu buang "\\n" terakhir dan panggil [[onEvent({ type, data, id })]] (type default "message").',
      'Chunk bisa terpotong di mana saja — termasuk di antara \\r dan \\n. [[end()]] membuang event yang belum lengkap.'
    ],
    konsep: ['Streaming parser = state machine dengan buffer sisa (carry-over).', 'Kasus tersulit: CRLF terbelah di dua chunk — \\r di akhir chunk tidak boleh menghasilkan baris kosong ekstra saat \\n datang.', 'Uji properti: memberi input per karakter harus identik dengan sekaligus.'],
    standar: ['Sesuai spesifikasi WHATWG', 'Invarian terhadap pemotongan chunk', 'O(n)'],
    hints: ['Simpan flag pendingCR: jika chunk berikutnya diawali \\n, buang satu \\n.'],
    starter: R`class SSEParser {
  constructor(onEvent) {
    this.onEvent = onEvent;
    // TODO
  }
  feed(chunk) {}
  end() {}
}
`,
    ref: R`class SSEParser {
  constructor(onEvent) {
    this.onEvent = onEvent;
    this.buf = '';
    this.data = '';
    this.type = '';
    this.lastId = '';
    this.retry = null;
    this.pendingCR = false;
  }

  feed(chunk) {
    let s = String(chunk);
    if (this.pendingCR && s.startsWith('\n')) s = s.slice(1);
    this.pendingCR = false;
    this.buf += s;
    for (;;) {
      const m = /\r\n|\r|\n/.exec(this.buf);
      if (!m) break;
      const line = this.buf.slice(0, m.index);
      if (m[0] === '\r' && m.index === this.buf.length - 1) this.pendingCR = true;
      this.buf = this.buf.slice(m.index + m[0].length);
      this.line(line);
    }
  }

  line(l) {
    if (l === '') return this.dispatch();
    if (l[0] === ':') return;
    const i = l.indexOf(':');
    const field = i === -1 ? l : l.slice(0, i);
    let value = i === -1 ? '' : l.slice(i + 1);
    if (value[0] === ' ') value = value.slice(1);
    if (field === 'data') this.data += value + '\n';
    else if (field === 'event') this.type = value;
    else if (field === 'id') { if (!value.includes('\0')) this.lastId = value; }
    else if (field === 'retry') { if (/^\d+$/.test(value)) this.retry = Number(value); }
  }

  dispatch() {
    if (this.data === '') { this.type = ''; return; }
    const ev = { type: this.type || 'message', data: this.data.slice(0, -1), id: this.lastId };
    this.data = '';
    this.type = '';
    this.onEvent(ev);
  }

  end() {
    this.buf = '';
    this.data = '';
    this.type = '';
    this.pendingCR = false;
  }
}
`,
    tests: R`
const collect = (chunks) => { const out = []; const p = new SSEParser((e) => out.push(e)); chunks.forEach((c) => p.feed(c)); p.end(); return { out, p }; };
const STREAM = ': keep-alive\nid: 7\nevent: delta\ndata: {"t":"Hal"}\n\ndata: baris1\ndata:baris2\n\nevent: ping\n\nretry: 3000\ndata: lanjut\n\n';

test('Event dasar, multi-baris, komentar, id bertahan', () => {
  const { out, p } = collect([STREAM]);
  assertEq(out, [{ type: 'delta', data: '{"t":"Hal"}', id: '7' }, { type: 'message', data: 'baris1\nbaris2', id: '7' }, { type: 'message', data: 'lanjut', id: '7' }]);
  assertEq(p.retry, 3000);
});
test('Per karakter == sekaligus', () => {
  assertEq(collect(STREAM.split('')).out, collect([STREAM]).out);
});
test('CRLF dan CR, termasuk CRLF terbelah', () => {
  const crlf = STREAM.replace(/\n/g, '\r\n');
  assertEq(collect([crlf]).out, collect([STREAM]).out);
  assertEq(collect(crlf.split('')).out, collect([STREAM]).out);
  assertEq(collect([STREAM.replace(/\n/g, '\r')]).out, collect([STREAM]).out);
});
test('end() membuang event tak lengkap & retry tidak valid diabaikan', () => {
  const { out, p } = collect(['retry: 10x\ndata: setengah']);
  assertEq(out, []); assertEq(p.retry, null);
});
test('Field tanpa titik dua', () => {
  assertEq(collect(['data\ndata\n\n']).out, [{ type: 'message', data: '\n', id: '' }]);
});
`
  });

  /* ---------------- R ---------------- */
  C.push({
    id: 'r-pipe-base', lang: 'r', track: 'data', tier: 1, minutes: 20,
    title: 'Rekap data dengan base R + native pipe |>',
    kasus: 'Membuat tabel rekap cepat di server R yang tidak boleh memasang paket tambahan (lingkungan produksi terkunci).',
    brief: [
      'Tulis [[rekap(df)]] untuk data.frame berkolom [[kecamatan]], [[sektor]], [[omzet]] (bisa NA).',
      'Hasil: data.frame kolom [[kecamatan, n_usaha, total_omzet, rata2]] — n_usaha = jumlah baris, total & rata-rata mengabaikan NA. Urut [[total_omzet]] menurun, rownames di-reset.',
      'Wajib memakai native pipe [[|>]] (R ≥ 4.1) dan tanpa dplyr.'
    ],
    konsep: ['Native pipe |> dan lambda \\(x) adalah sintaks base R modern — tanpa magrittr.', 'split() + lapply() + do.call(rbind, ...) = pola split-apply-combine klasik.'],
    standar: ['Tanpa dependensi', 'Kolom & urutan persis', 'NA ditangani eksplisit'],
    hints: ['df |> split(df$kecamatan) |> lapply(\\(g) data.frame(...))'],
    starter: R`rekap <- function(df) {
  # TODO: gunakan |>
}
`,
    ref: R`rekap <- function(df) {
  groups <- df |> split(df$kecamatan)
  res <- lapply(names(groups), \(k) {
    g <- groups[[k]]
    data.frame(
      kecamatan = k,
      n_usaha = nrow(g),
      total_omzet = sum(g$omzet, na.rm = TRUE),
      rata2 = mean(g$omzet, na.rm = TRUE)
    )
  }) |> do.call(what = rbind)
  res <- res[order(-res$total_omzet, res$kecamatan), ]
  rownames(res) <- NULL
  res
}
`,
    tests: R`
df <- data.frame(kecamatan = c("Dolok", "Hulu", "Dolok", "Padang", "Hulu"),
                 sektor = c("G", "C", "C", "G", "G"),
                 omzet = c(120, NA, 80, 300, 40))
test_that("Struktur kolom", {
  expect_equal(names(rekap(df)), c("kecamatan", "n_usaha", "total_omzet", "rata2"))
})
test_that("Nilai & urutan", {
  r <- rekap(df)
  expect_equal(r$kecamatan, c("Padang", "Dolok", "Hulu"))
  expect_equal(r$n_usaha, c(1, 2, 2))
  expect_equal(r$total_omzet, c(300, 200, 40))
  expect_equal(r$rata2, c(300, 100, 40))
})
test_that("Rownames di-reset", {
  expect_equal(rownames(rekap(df)), c("1", "2", "3"))
})
test_that("Memakai native pipe |> (dan fungsi bekerja)", { expect_true(grepl("|>", .src, fixed = TRUE) && is.data.frame(rekap(df))) })
test_that("Tanpa dplyr (dan fungsi bekerja)", { expect_true(!grepl("dplyr", .src, fixed = TRUE) && is.data.frame(rekap(df))) })
`
  });

  C.push({
    id: 'r-ols-qr', lang: 'r', track: 'ml', tier: 2, minutes: 30,
    title: 'OLS via dekomposisi QR + standard error (tanpa lm)',
    kasus: 'Memvalidasi angka elastisitas di laporan kebijakan: hasil harus identik dengan lm() tetapi dihitung transparan.',
    brief: [
      '[[ols(X, y)]] — X matriks prediktor tanpa intercept. Tambahkan kolom "(Intercept)".',
      'Kembalikan [[list(coef, se, r2)]] dengan [[coef]] dan [[se]] bernama sesuai kolom.',
      'Gunakan [[qr()]] / [[qr.coef()]] dan [[chol2inv(qr.R(...))]] untuk (XᵀX)⁻¹ — jangan [[solve(t(X) %*% X)]] dan jangan [[lm()]].'
    ],
    konsep: ['QR lebih stabil daripada membalik XᵀX (kondisi XᵀX = kuadrat kondisi X).', 'SE = sqrt(diag((XᵀX)⁻¹) · σ²), σ² = RSS / (n − p).'],
    standar: ['Identik lm() hingga 1e-6', 'Stabil numerik', 'Nama koefisien benar'],
    hints: ['qx <- qr(X); beta <- qr.coef(qx, y)', 'resid <- y - X %*% beta'],
    starter: R`ols <- function(X, y) {
  X <- cbind("(Intercept)" = 1, as.matrix(X))
  # TODO
}
`,
    ref: R`ols <- function(X, y) {
  X <- cbind("(Intercept)" = 1, as.matrix(X))
  qx <- qr(X)
  beta <- qr.coef(qx, y)
  resid <- as.vector(y - X %*% beta)
  n <- nrow(X)
  p <- ncol(X)
  sigma2 <- sum(resid^2) / (n - p)
  se <- sqrt(diag(chol2inv(qr.R(qx))) * sigma2)
  names(se) <- colnames(X)
  names(beta) <- colnames(X)
  r2 <- 1 - sum(resid^2) / sum((y - mean(y))^2)
  list(coef = beta, se = se, r2 = r2)
}
`,
    tests: R`
X <- as.matrix(mtcars[, c("wt", "hp")])
y <- mtcars$mpg
fit <- lm(mpg ~ wt + hp, data = mtcars)
test_that("Koefisien = lm()", { expect_equal(unname(ols(X, y)$coef), unname(coef(fit))) })
test_that("Standard error = lm()", { expect_equal(unname(ols(X, y)$se), unname(summary(fit)$coefficients[, 2])) })
test_that("R kuadrat = lm()", { expect_equal(ols(X, y)$r2, summary(fit)$r.squared) })
test_that("Nama koefisien", { expect_equal(names(ols(X, y)$coef), c("(Intercept)", "wt", "hp")) })
test_that("Tanpa lm() / solve() di solusi (dan fungsi bekerja)", { expect_true(!grepl("\\blm\\s*\\(|\\bsolve\\s*\\(", .src, perl = TRUE) && length(ols(X, y)$coef) == 3) })
`
  });

  C.push({
    id: 'r-bootstrap', lang: 'r', track: 'data', tier: 3, minutes: 30,
    title: 'Interval kepercayaan bootstrap (vectorized, reproducible)',
    kasus: 'Menyajikan ketidakpastian estimasi rata-rata omzet UMKM dari sampel kecil tanpa asumsi distribusi normal.',
    brief: [
      '[[boot_ci(x, stat = mean, B = 2000, conf = 0.95, seed = 1)]] → vektor tak bernama [[c(lower, upper)]] memakai metode persentil.',
      'Panggil [[set.seed(seed)]] di dalam fungsi agar hasil reproducible. Resample dengan pengembalian, hitung [[stat]] untuk setiap sampel ulang.',
      'Tanpa for-loop (gunakan [[vapply]] / [[replicate]]).'
    ],
    konsep: ['Bootstrap persentil: kuantil (α/2, 1−α/2) dari distribusi statistik hasil resampling.', 'vapply lebih aman daripada sapply karena tipe keluaran dikunci.'],
    standar: ['Reproducible', 'Fungsi statistik bisa diganti (higher-order function)', 'Vectorized'],
    hints: ['bs <- vapply(seq_len(B), \\(i) stat(sample(x, replace = TRUE)), numeric(1))', 'unname(quantile(bs, c(a, 1 - a)))'],
    starter: R`boot_ci <- function(x, stat = mean, B = 2000, conf = 0.95, seed = 1) {
  # TODO
}
`,
    ref: R`boot_ci <- function(x, stat = mean, B = 2000, conf = 0.95, seed = 1) {
  set.seed(seed)
  bs <- vapply(seq_len(B), \(i) stat(sample(x, replace = TRUE)), numeric(1))
  a <- (1 - conf) / 2
  unname(quantile(bs, c(a, 1 - a)))
}
`,
    tests: R`
set.seed(42)
x <- rnorm(200, mean = 50, sd = 10)
test_that("Panjang 2 & terurut", { ci <- boot_ci(x); expect_true(length(ci) == 2 && ci[1] < ci[2]) })
test_that("Memuat rata-rata sampel", { ci <- boot_ci(x); expect_true(ci[1] < mean(x) && mean(x) < ci[2]) })
test_that("Lebar mendekati teori normal (±25%)", {
  ci <- boot_ci(x, B = 3000)
  th <- 2 * qnorm(0.975) * sd(x) / sqrt(length(x))
  expect_true(abs(diff(ci) - th) / th < 0.25)
})
test_that("Reproducible untuk seed sama", { expect_equal(boot_ci(x, seed = 7), boot_ci(x, seed = 7)) })
test_that("Statistik kustom & conf lebih kecil = lebih sempit", {
  expect_true(diff(boot_ci(x, median, conf = 0.9)) < diff(boot_ci(x, median, conf = 0.99)))
})
test_that("Tanpa for-loop (dan fungsi bekerja)", { expect_true(!grepl("for\\s*\\(", .src, perl = TRUE) && length(boot_ci(x)) == 2) })
`
  });

  /* ---------------- SQL ---------------- */
  C.push({
    id: 'sql-yoy', lang: 'sql', track: 'data', tier: 2, minutes: 20,
    title: 'Pertumbuhan year-on-year dengan window function LAG',
    kasus: 'Dashboard ekonomi regional menampilkan pertumbuhan PDRB per kabupaten dari tahun ke tahun.',
    brief: ['Tabel [[pdrb(region, tahun, nilai)]]. Tulis query yang menghasilkan kolom [[region, tahun, nilai, growth_pct]] dengan growth_pct = ROUND((nilai − nilai tahun sebelumnya) × 100 / nilai tahun sebelumnya, 2), NULL untuk tahun pertama.', 'Urut berdasarkan region, tahun. Wajib memakai window function (OVER).'],
    konsep: ['LAG(x) OVER (PARTITION BY ... ORDER BY ...) mengambil baris sebelumnya tanpa self-join.', 'Klausa WINDOW w AS (...) menghindari duplikasi definisi jendela.', 'Kalikan dengan 100.0 untuk memaksa aritmetika real.'],
    standar: ['Tanpa self-join', 'NULL-safe', 'Urutan deterministik'],
    hints: ['ROUND((nilai - LAG(nilai) OVER w) * 100.0 / LAG(nilai) OVER w, 2)'],
    setup: R`CREATE TABLE pdrb (region TEXT, tahun INTEGER, nilai REAL);
INSERT INTO pdrb VALUES
 ('Padang Lawas Utara', 2022, 9800), ('Gunungsitoli', 2022, 5100), ('Padang Lawas Utara', 2023, 10450),
 ('Gunungsitoli', 2023, 5380), ('Padang Lawas Utara', 2024, 11020), ('Gunungsitoli', 2024, 5600),
 ('Batam', 2023, 210000), ('Batam', 2022, 198500), ('Batam', 2024, 224300), ('Padang Lawas Utara', 2025, 11710);`,
    starter: R`SELECT region, tahun, nilai
FROM pdrb
ORDER BY region, tahun;
`,
    ref: R`SELECT region, tahun, nilai,
       ROUND((nilai - LAG(nilai) OVER w) * 100.0 / LAG(nilai) OVER w, 2) AS growth_pct
FROM pdrb
WINDOW w AS (PARTITION BY region ORDER BY tahun)
ORDER BY region, tahun;
`,
    sqlChecks: [{ name: 'Memakai window function (OVER)', re: '\\bOVER\\b' }]
  });

  C.push({
    id: 'sql-dedup', lang: 'sql', track: 'data', tier: 3, minutes: 25,
    title: 'Deduplikasi data lapangan: ROW_NUMBER dalam CTE',
    kasus: 'Aplikasi pendataan offline mengirim ulang record yang sama berkali-kali. Ambil versi terbaru per rumah tangga; jika waktu sama, status "final" menang atas "draft".',
    brief: ['Tabel [[responden(id_ruta, nama, updated_at, status)]]. Hasilkan [[id_ruta, nama, updated_at, status]] satu baris per id_ruta (yang terbaru; seri → final dulu), urut id_ruta.', 'Gunakan CTE (WITH) + ROW_NUMBER().'],
    konsep: ['ROW_NUMBER memberi nomor unik; RANK memberi nilai sama untuk seri (dan melompat).', 'Pola "latest record per key" adalah pekerjaan harian data engineer (SCD, CDC).'],
    standar: ['Satu baris per kunci', 'Tie-break eksplisit', 'Terbaca (CTE)'],
    hints: ["ORDER BY updated_at DESC, CASE status WHEN 'final' THEN 0 ELSE 1 END"],
    setup: R`CREATE TABLE responden (id_ruta TEXT, nama TEXT, updated_at TEXT, status TEXT);
INSERT INTO responden VALUES
 ('R003', 'Sitompul', '2026-05-02 09:00', 'draft'),
 ('R001', 'Harahap', '2026-05-01 08:00', 'draft'),
 ('R001', 'Harahap A.', '2026-05-01 10:30', 'final'),
 ('R002', 'Siregar', '2026-05-03 11:00', 'draft'),
 ('R002', 'Siregar B.', '2026-05-03 11:00', 'final'),
 ('R003', 'Sitompul', '2026-05-01 07:00', 'final'),
 ('R004', 'Nasution', '2026-05-04 12:00', 'draft');`,
    starter: R`SELECT id_ruta, nama, updated_at, status
FROM responden
ORDER BY id_ruta;
`,
    ref: R`WITH ranked AS (
  SELECT *,
         ROW_NUMBER() OVER (
           PARTITION BY id_ruta
           ORDER BY updated_at DESC, CASE status WHEN 'final' THEN 0 ELSE 1 END
         ) AS rn
  FROM responden
)
SELECT id_ruta, nama, updated_at, status
FROM ranked
WHERE rn = 1
ORDER BY id_ruta;
`,
    sqlChecks: [{ name: 'Memakai CTE (WITH)', re: '^\\s*WITH\\b' }, { name: 'Memakai ROW_NUMBER()', re: 'ROW_NUMBER\\s*\\(' }]
  });

  C.push({
    id: 'sql-cohort', lang: 'sql', track: 'data', tier: 4, minutes: 40,
    title: 'Analisis retensi cohort bulanan',
    kasus: 'Produk SaaS/aplikasi internal ingin tahu berapa persen pengguna tiap bulan pendaftaran yang masih aktif di bulan-bulan berikutnya.',
    brief: ['Tabel [[users(user_id, signup_date)]] dan [[events(user_id, event_date)]]. Hasilkan [[cohort_month]] (YYYY-MM), [[month_offset]] (0 = bulan daftar), [[active_users]] (pengguna unik), [[retention_pct]] = ROUND(active × 100 / ukuran cohort, 1).', 'Abaikan event sebelum bulan daftar. Urut cohort_month, month_offset.'],
    konsep: ['Selisih bulan = (tahun·12 + bulan) event − (tahun·12 + bulan) cohort.', 'COUNT(DISTINCT) atau SELECT DISTINCT sebelum agregasi agar satu pengguna tidak terhitung ganda.'],
    standar: ['Pengguna unik', 'Ukuran cohort benar (termasuk yang tidak pernah aktif)', 'Query modular dengan CTE'],
    hints: ["strftime('%Y', d) * 12 + strftime('%m', d) — cast ke INTEGER."],
    setup: R`CREATE TABLE users (user_id INTEGER, signup_date TEXT);
CREATE TABLE events (user_id INTEGER, event_date TEXT);
INSERT INTO users VALUES (1,'2026-01-05'),(2,'2026-01-20'),(3,'2026-01-31'),(4,'2026-02-02'),(5,'2026-02-14'),(6,'2026-03-01');
INSERT INTO events VALUES
 (1,'2026-01-06'),(1,'2026-01-09'),(2,'2026-01-21'),(3,'2026-01-31'),
 (1,'2026-02-10'),(3,'2026-02-11'),(4,'2026-02-03'),(5,'2026-02-15'),
 (1,'2026-03-03'),(4,'2026-03-04'),(4,'2026-03-20'),(6,'2026-03-02'),
 (2,'2025-12-30'),(5,'2026-04-01'),(3,'2026-04-02');`,
    starter: R`SELECT strftime('%Y-%m', signup_date) AS cohort_month, COUNT(*) AS n
FROM users
GROUP BY 1;
`,
    ref: R`WITH c AS (
  SELECT user_id, strftime('%Y-%m', signup_date) AS cohort,
         CAST(strftime('%Y', signup_date) AS INTEGER) * 12
           + CAST(strftime('%m', signup_date) AS INTEGER) AS cm
  FROM users
),
a AS (
  SELECT DISTINCT e.user_id, c.cohort,
         CAST(strftime('%Y', e.event_date) AS INTEGER) * 12
           + CAST(strftime('%m', e.event_date) AS INTEGER) - c.cm AS month_offset
  FROM events e JOIN c ON c.user_id = e.user_id
),
size AS (SELECT cohort, COUNT(*) AS n FROM c GROUP BY cohort)
SELECT a.cohort AS cohort_month, a.month_offset,
       COUNT(*) AS active_users,
       ROUND(COUNT(*) * 100.0 / s.n, 1) AS retention_pct
FROM a JOIN size s ON s.cohort = a.cohort
WHERE a.month_offset >= 0
GROUP BY a.cohort, a.month_offset, s.n
ORDER BY a.cohort, a.month_offset;
`,
    sqlChecks: [{ name: 'Memakai CTE (WITH)', re: '^\\s*WITH\\b' }]
  });

  /* ---------------- Tes penempatan ---------------- */
  const PLACEMENT: Soal[] = [
    { tier: 1, track: 'fondasi', q: 'Apa output kode berikut?', code: 'def f(x, acc=[]):\n    acc.append(x)\n    return acc\n\nf(1)\nprint(f(2))', opts: ['[2]', '[1, 2]', 'Error', '[[1], 2]'], ans: 1, why: 'Default argumen dievaluasi sekali saat def; list dipakai bersama antar panggilan (aturan B006).' },
    { tier: 1, track: 'fondasi', q: 'Penamaan mana yang sesuai PEP 8?', opts: ['class data_loader / def LoadData()', 'class DataLoader / def load_data()', 'class DATALOADER / def loadData()', 'class Data_Loader / def load-data()'], ans: 1, why: 'Kelas CapWords, fungsi & variabel snake_case.' },
    { tier: 1, track: 'data', q: 'Di R ≥ 4.1, x |> f(y) setara dengan…', opts: ['f(y, x)', 'f(x, y)', 'x(f, y)', 'f(x)(y)'], ans: 1, why: 'Native pipe menyisipkan sisi kiri sebagai argumen pertama.' },
    { tier: 2, track: 'data', q: 'pandas 3.0: df2 = df[df.a > 0]; df2["b"] = 1. Apa yang terjadi pada df?', opts: ['df ikut berubah karena df2 adalah view dari blok memori yang sama', 'Muncul SettingWithCopyWarning, lalu kolom b tetap tertulis ke df', 'df tidak berubah; Copy-on-Write menjadikan df2 sebuah salinan', 'Error karena hasil boolean indexing bersifat read-only di pandas 3'], ans: 2, why: 'Sejak pandas 3.0 Copy-on-Write adalah satu-satunya mode: hasil indexing selalu berperilaku seperti salinan.' },
    { tier: 2, track: 'ml', q: 'StandardScaler di-fit pada SELURUH data sebelum train/test split. Masalahnya?', opts: ['Aman, karena scaler hanya menggeser rata-rata dan tidak memakai label', 'Model cenderung underfit karena rentang fitur menjadi terlalu sempit', 'Hanya boros komputasi; skor evaluasi tetap sama dengan fit di train', 'Data leakage: statistik test ikut bocor ke proses training'], ans: 3, why: 'Informasi dari test set memengaruhi transformasi training → estimasi performa terlalu optimistis. Fit scaler di dalam Pipeline, hanya pada train.' },
    { tier: 2, track: 'ml', q: 'Deteksi fraud dengan 1% kelas positif. Metrik utama paling informatif?', opts: ['PR-AUC / average precision', 'Akurasi, karena langsung menunjukkan proporsi prediksi yang benar', 'Specificity, karena kelas negatif mendominasi hampir seluruh data', 'MSE antara probabilitas prediksi dan label 0/1 di seluruh data'], ans: 0, why: 'Model yang selalu memprediksi negatif sudah 99% akurat — tidak berguna. PR-AUC fokus pada kualitas deteksi kelas positif yang langka.' },
    { tier: 3, track: 'cv', q: 'IoU box [0,0,2,2] dan [1,1,3,3] adalah…', opts: ['1/4', '1/3', '1/7', '1/2'], ans: 2, why: 'Irisan 1, gabungan 4 + 4 − 1 = 7.' },
    { tier: 3, track: 'dl', q: 'Mengapa softmax mengurangi nilai maksimum sebelum exp?', opts: ['Agar distribusi lebih tajam, mirip menurunkan temperature', 'Agar gradien logit terbesar menjadi nol saat backpropagation', 'Stabilitas numerik: mencegah overflow, hasilnya identik', 'Syarat agar cross-entropy tetap konveks terhadap logit'], ans: 2, why: 'softmax(x) = softmax(x − c) untuk konstanta c, jadi hasil tidak berubah tetapi exp tidak meledak.' },
    { tier: 3, track: 'fondasi', q: 'Urutan output JavaScript?', code: "console.log('A');\nsetTimeout(() => console.log('B'));\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');", opts: ['A B C D', 'A D B C', 'A C D B', 'A D C B'], ans: 3, why: 'Kode sinkron dulu, lalu microtask (Promise), lalu macrotask (setTimeout).' },
    { tier: 3, track: 'data', q: 'Bedanya ROW_NUMBER() dan RANK() pada nilai seri?', opts: ['Sama saja; keduanya memberi nomor unik mengikuti ORDER BY', 'RANK selalu unik; ROW_NUMBER memberi nomor sama untuk nilai seri', 'ROW_NUMBER selalu unik; RANK menyamakan nilai seri lalu melompat', 'ROW_NUMBER mengabaikan ORDER BY dan memakai urutan fisik tabel'], ans: 2, why: 'Contoh skor 10,10,9 → ROW_NUMBER 1,2,3; RANK 1,1,3 (DENSE_RANK yang 1,1,2).' },
    { tier: 4, track: 'cv', q: 'Detektor end-to-end "NMS-free" seperti YOLO26 berarti…', opts: ['Head one-to-one memberi prediksi unik tanpa NMS; tiling tetap perlu merging', 'NMS tetap jalan, hanya dipindah ke dalam graph GPU sehingga tak terlihat saat ekspor', 'Model tidak bisa mendeteksi objek bertumpuk, sehingga memang tidak butuh NMS', 'Model anchor-free sehingga IoU tidak lagi dipakai saat training maupun inferensi'], ans: 0, why: 'Penghapusan NMS mengurangi latensi & menyederhanakan ekspor; tetapi pipeline tiling (pola SAHI) tetap butuh penggabungan.' },
    { tier: 4, track: 'ai', q: 'Perubahan utama MCP spesifikasi 2026-07-28?', opts: ['Transport diganti gRPC sehingga JSON-RPC tidak lagi didukung server', 'Tools dihapus; semua kemampuan server diekspos lewat resources', 'Koneksi wajib WebSocket persisten agar sesi bisa dipulihkan', 'Stateless: tiap request membawa versi & kapabilitas klien di _meta'], ans: 3, why: 'Sesi tingkat protokol dihapus sehingga request bisa dilayani instance mana pun; state aplikasi dikelola lewat handle eksplisit bila perlu.' },
    { tier: 4, track: 'dl', q: 'Di autograd, mengapa gradien diakumulasi (+=), bukan di-assign?', opts: ['Menghemat memori karena tensor gradien tidak perlu dialokasi ulang', 'Satu node bisa dipakai beberapa jalur; kontribusinya dijumlahkan', 'Agar learning rate efektif tetap konstan antariterasi training', 'Hanya konvensi PyTorch; secara matematis assign memberi hasil sama'], ans: 1, why: 'Chain rule multivariabel menjumlahkan kontribusi semua jalur: d(x·x)/dx = x + x = 2x.' },
    { tier: 5, track: 'dl', q: 'Kompleksitas self-attention naif terhadap panjang sekuens L, dan apa yang diubah FlashAttention?', opts: ['O(L²); FlashAttention mengaproksimasi attention sehingga komputasinya O(L)', 'O(L); FlashAttention menurunkannya ke O(1) dengan cache key-value', 'O(L log L); FlashAttention mengganti dot-product dengan konvolusi FFT', 'O(L²); tiling membuat memori O(L), komputasi tetap O(L²)'], ans: 3, why: 'FlashAttention adalah optimasi IO-aware yang exact, bukan aproksimasi.' },
    { tier: 5, track: 'sim', q: 'Kontroler PID stabil tiba-tiba berosilasi setelah ditambah latensi aktuator 150 ms. Langkah pertama yang paling tepat?', opts: ['Naikkan gain P agar kontroler bereaksi lebih cepat menutupi latensi', 'Perbesar gain integral agar error akibat latensi cepat terkoreksi', 'Turunkan gain & tambah feed-forward/prediksi (Smith predictor)', 'Naikkan frekuensi sampling sensor agar latensi aktuator tak berpengaruh'], ans: 2, why: 'Delay menambah lag fase dan menggerus margin fase; gain tinggi + lag = osilasi.' }
  ];

export { PLACEMENT };
export default C;
