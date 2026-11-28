/* Mode Cerita — Saga "Benteng Siber" (JavaScript). Catatan: jangan pakai template literal di kode JS (bentrok dengan String.raw). */
import type { Tantangan } from './tipe.ts';
import { kisah } from './cerita-alat.ts';

const R = String.raw;
const C: Tantangan[] = [];

C.push(kisah({
  id: 'bs-1-caesar', lang: 'javascript', track: 'fondasi', kesulitan: 1, minutes: 8,
  title: 'Pesan rahasia dari menara',
  cerita: {
    kisah: 'benteng', bab: 1, gaya: 'lanjutkan',
    pembuka: 'Kamu baru bergabung dengan Benteng Siber — unit pertahanan digital kota. Kapten Nara menyambutmu dengan selembar kertas berisi huruf acak.\n\n"Pesan dari menara pengawas, disandikan dengan sandi Caesar: setiap huruf digeser sejumlah langkah. Mesin pembacanya rusak di bagian rumus geser. Perbaiki, dan baca pesannya!"',
    penutup: 'Pesan terbaca: "SERANGAN DATANG DARI GERBANG UTARA". Kapten Nara langsung memerintahkan siaga satu. "Selamat datang di tim," katanya.',
  },
  kasus: 'Lengkapi rumus geser huruf pada sandi Caesar.',
  brief: [
    'Di [[geser(huruf, n)]], hitung kode baru: [[((kode − awal + n) % 26 + 26) % 26]] lalu ubah kembali jadi huruf dengan [[String.fromCharCode(awal + ...)]].',
    '[[awal]] = 65 untuk huruf besar, 97 untuk huruf kecil (sudah dihitung). [[n]] bisa negatif — itulah gunanya [[+ 26]] kedua.',
    'Fungsi [[enkripsi]] dan [[dekripsi]] sudah jadi.',
  ],
  konsep: ['Operator [[%]] di JavaScript bisa menghasilkan negatif ([[-3 % 26 === -3]]); trik [[(x % m + m) % m]] membuatnya selalu positif.', '[[charCodeAt]] dan [[String.fromCharCode]] mengubah huruf ↔ angka.'],
  standar: ['Huruf besar/kecil dipertahankan', 'Karakter non-huruf tidak berubah'],
  hints: ['const kode = ((huruf.charCodeAt(0) - awal + n) % 26 + 26) % 26;', 'return String.fromCharCode(awal + kode);'],
  starter: R`// Mesin sandi Caesar Benteng Siber

function geser(huruf, n) {
  const awal = huruf === huruf.toUpperCase() ? 65 : 97;
  // TODO: hitung kode baru dengan modulo 26 (n bisa negatif), lalu kembalikan hurufnya
  return huruf;
}

function enkripsi(teks, kunci) {
  return [...teks].map((ch) => (/[a-z]/i.test(ch) ? geser(ch, kunci) : ch)).join('');
}

function dekripsi(teks, kunci) {
  return enkripsi(teks, -kunci);
}
`,
  ref: R`// Mesin sandi Caesar Benteng Siber

function geser(huruf, n) {
  const awal = huruf === huruf.toUpperCase() ? 65 : 97;
  const kode = ((huruf.charCodeAt(0) - awal + n) % 26 + 26) % 26;
  return String.fromCharCode(awal + kode);
}

function enkripsi(teks, kunci) {
  return [...teks].map((ch) => (/[a-z]/i.test(ch) ? geser(ch, kunci) : ch)).join('');
}

function dekripsi(teks, kunci) {
  return enkripsi(teks, -kunci);
}
`,
  tests: R`
test('geser maju & melingkar', () => {
  assertEq(geser('A', 3), 'D');
  assertEq(geser('Z', 1), 'A');
  assertEq(geser('y', 3), 'b');
});
test('geser mundur (n negatif)', () => {
  assertEq(geser('C', -5), 'X');
});
test('Membaca pesan menara', () => {
  const pesan = dekripsi('VHUDQJDQ GDWDQJ GDUL JHUEDQJ XWDUD', 3);
  console.log(pesan);
  assertEq(pesan, 'SERANGAN DATANG DARI GERBANG UTARA');
});
test('Bolak-balik & tanda baca tetap', () => {
  const asli = 'Halo, Benteng! 2026';
  assertEq(dekripsi(enkripsi(asli, 11), 11), asli);
  assertEq(enkripsi('a-b', 1), 'b-c');
});
`,
}));

C.push(kisah({
  id: 'bs-2-sandi', lang: 'javascript', track: 'fondasi', kesulitan: 2, minutes: 15,
  title: 'Penjaga gerbang kata sandi',
  cerita: {
    kisah: 'benteng', bab: 2, gaya: 'teka-teki',
    pembuka: 'Serangan semalam berhasil ditahan, tapi penyelidikan menemukan penyebabnya: banyak petugas memakai kata sandi lemah seperti "benteng123".\n\nKapten Nara ingin pemeriksa kata sandi di setiap terminal. "Jangan cuma bilang lemah — beri tahu ATURAN MANA yang dilanggar, supaya petugas tahu cara memperbaikinya."',
    penutup: 'Dalam seminggu, semua petugas mengganti kata sandinya. Audit berikutnya: nol kata sandi lemah. Kapten Nara memasang pemeriksamu di portal utama benteng.',
  },
  kasus: 'Validasi kata sandi berbasis aturan dengan pesan yang bisa ditindaklanjuti.',
  brief: [
    '[[periksaSandi(sandi, nama)]] → array id aturan yang DILANGGAR, dengan urutan tetap: [[panjang]] (< 12 karakter), [[huruf-besar]], [[huruf-kecil]], [[angka]], [[simbol]] (karakter selain huruf/angka/spasi), [[nama]] (mengandung nama pengguna, tanpa peduli besar-kecil, bila nama ≥ 3 huruf), [[berulang]] (karakter sama 3× berturut-turut), [[umum]] (ada di [[UMUM]], tanpa peduli besar-kecil).',
    '[[kekuatan(sandi, nama)]] → [[kuat]] (0 pelanggaran), [[sedang]] (1–2), [[lemah]] (≥ 3).',
  ],
  konsep: ['Regex singkat untuk kelas karakter: [[/[A-Z]/]], [[/\\d/]], [[/[^A-Za-z0-9\\s]/]], dan backreference [[/(.)\\1\\1/]] untuk tiga karakter sama.', 'Pesan error yang spesifik adalah praktik UX keamanan modern (NIST SP 800-63B menyarankan cek terhadap daftar sandi umum).'],
  standar: ['Urutan aturan tetap', 'Tidak case-sensitive untuk nama & daftar umum'],
  hints: ["const gagal = []; if (sandi.length < 12) gagal.push('panjang');", "if (nama.length >= 3 && sandi.toLowerCase().includes(nama.toLowerCase())) gagal.push('nama');", "if (/(.)\\1\\1/.test(sandi)) gagal.push('berulang');"],
  starter: R`// Pemeriksa kata sandi Benteng Siber

const UMUM = ['password123', 'benteng123', 'qwerty12345', 'iloveyou', 'admin12345'];

function periksaSandi(sandi, nama) {
  const gagal = [];
  return gagal;
}

function kekuatan(sandi, nama) {
  return 'kuat';
}
`,
  ref: R`// Pemeriksa kata sandi Benteng Siber

const UMUM = ['password123', 'benteng123', 'qwerty12345', 'iloveyou', 'admin12345'];

function periksaSandi(sandi, nama) {
  const gagal = [];
  if (sandi.length < 12) gagal.push('panjang');
  if (!/[A-Z]/.test(sandi)) gagal.push('huruf-besar');
  if (!/[a-z]/.test(sandi)) gagal.push('huruf-kecil');
  if (!/\d/.test(sandi)) gagal.push('angka');
  if (!/[^A-Za-z0-9\s]/.test(sandi)) gagal.push('simbol');
  if (nama.length >= 3 && sandi.toLowerCase().includes(nama.toLowerCase())) gagal.push('nama');
  if (/(.)\1\1/.test(sandi)) gagal.push('berulang');
  if (UMUM.includes(sandi.toLowerCase())) gagal.push('umum');
  return gagal;
}

function kekuatan(sandi, nama) {
  const n = periksaSandi(sandi, nama).length;
  if (n === 0) return 'kuat';
  return n <= 2 ? 'sedang' : 'lemah';
}
`,
  tests: R`
test('Sandi kuat lolos semua aturan', () => {
  assertEq(periksaSandi('Kopi-Pagi#2026', 'nara'), []);
  assertEq(kekuatan('Kopi-Pagi#2026', 'nara'), 'kuat');
});
test('benteng123: banyak pelanggaran', () => {
  assertEq(periksaSandi('benteng123', 'dimas'), ['panjang', 'huruf-besar', 'simbol', 'umum']);
  assertEq(kekuatan('benteng123', 'dimas'), 'lemah');
});
test('Mengandung nama (tanpa peduli huruf besar)', () => {
  assertEq(periksaSandi('SuperNARA!2026x', 'Nara'), ['nama']);
  assertEq(periksaSandi('SuperAb!2026xyz', 'ab'), []);
});
test('Karakter berulang 3x', () => {
  assertEq(periksaSandi('Kopi-Paaagi#26', 'zz'), ['berulang']);
  assertEq(periksaSandi('Kopi-PaAagi#26', 'zz'), [], 'beda kapital bukan berulang');
});
test('Spasi bukan simbol; kekuatan sedang', () => {
  assertEq(periksaSandi('Kalimat Panjang 2026', 'nara'), ['simbol']);
  assertEq(kekuatan('Kalimat Panjang 2026', 'nara'), 'sedang');
});
`,
}));

C.push(kisah({
  id: 'bs-3-laju', lang: 'javascript', track: 'fondasi', kesulitan: 3, minutes: 25,
  title: 'Pembatas laju di gerbang API',
  cerita: {
    kisah: 'benteng', bab: 3, gaya: 'teka-teki',
    pembuka: 'Pukul 03:14 alarm berbunyi: satu alamat IP mengirim 40.000 permintaan per menit ke gerbang API benteng. Server mulai megap-megap.\n\nKapten Nara: "Pasang token bucket. Setiap klien punya ember token; setiap permintaan memakai token; ember terisi lagi perlahan seiring waktu. Ember penuh = boleh burst sebentar, tapi tidak bisa membanjiri terus-menerus."',
    penutup: 'Banjir permintaan langsung terbendung, sementara pengguna normal tidak merasakan apa-apa. Token bucket yang kamu tulis adalah algoritma yang sama dengan yang dipakai Cloudflare dan AWS API Gateway.',
  },
  kasus: 'Token bucket per kunci dengan jam yang bisa disuntikkan (untuk pengujian).',
  brief: [
    '[[new PembatasLaju({ kapasitas, isiPerDetik, jam })]]: [[jam()]] mengembalikan waktu dalam milidetik (default [[Date.now]]).',
    '[[izinkan(kunci, biaya = 1)]]: ember baru dimulai PENUH. Sebelum memeriksa, isi ulang [[(selisih_ms / 1000) × isiPerDetik]] token (maks kapasitas). Jika token ≥ biaya → kurangi & [[true]]; jika tidak → [[false]] (token tidak berkurang).',
    '[[sisa(kunci)]] → token saat ini setelah isi ulang (angka, boleh pecahan). Kunci yang belum pernah dipakai → kapasitas.',
  ],
  konsep: ['Lazy refill: tidak perlu timer; hitung isi ulang hanya saat ada permintaan, berdasarkan selisih waktu.', 'Dependency injection [[jam]] membuat kode berbasis waktu bisa diuji secara deterministik.'],
  standar: ['Per kunci terisolasi', 'Tanpa setInterval', 'Biaya > kapasitas selalu ditolak'],
  hints: ['this.ember = new Map(); simpan { token, terakhir } per kunci.', '_isi(kunci): const kini = this.jam(); e.token = Math.min(kapasitas, e.token + (kini - e.terakhir) / 1000 * isiPerDetik); e.terakhir = kini;', 'Kunci baru: { token: kapasitas, terakhir: this.jam() }.'],
  starter: R`// Token bucket untuk gerbang API

class PembatasLaju {
  constructor({ kapasitas, isiPerDetik, jam = Date.now }) {
    this.kapasitas = kapasitas;
    this.isiPerDetik = isiPerDetik;
    this.jam = jam;
  }

  izinkan(kunci, biaya = 1) {
    return true;
  }

  sisa(kunci) {
    return this.kapasitas;
  }
}
`,
  ref: R`// Token bucket untuk gerbang API

class PembatasLaju {
  constructor({ kapasitas, isiPerDetik, jam = Date.now }) {
    this.kapasitas = kapasitas;
    this.isiPerDetik = isiPerDetik;
    this.jam = jam;
    this.ember = new Map();
  }

  _isi(kunci) {
    const kini = this.jam();
    let e = this.ember.get(kunci);
    if (!e) {
      e = { token: this.kapasitas, terakhir: kini };
      this.ember.set(kunci, e);
      return e;
    }
    const tambah = ((kini - e.terakhir) / 1000) * this.isiPerDetik;
    e.token = Math.min(this.kapasitas, e.token + tambah);
    e.terakhir = kini;
    return e;
  }

  izinkan(kunci, biaya = 1) {
    const e = this._isi(kunci);
    if (e.token >= biaya) {
      e.token -= biaya;
      return true;
    }
    return false;
  }

  sisa(kunci) {
    return this._isi(kunci).token;
  }
}
`,
  tests: R`
const buatJam = () => { let t = 0; const f = () => t; f.maju = (ms) => { t += ms; }; return f; };

test('Burst sampai kapasitas, lalu ditolak', () => {
  const jam = buatJam();
  const p = new PembatasLaju({ kapasitas: 5, isiPerDetik: 1, jam });
  const hasil = [];
  for (let i = 0; i < 7; i++) hasil.push(p.izinkan('10.0.0.9'));
  assertEq(hasil, [true, true, true, true, true, false, false]);
});
test('Terisi ulang seiring waktu (pecahan)', () => {
  const jam = buatJam();
  const p = new PembatasLaju({ kapasitas: 5, isiPerDetik: 2, jam });
  for (let i = 0; i < 5; i++) p.izinkan('a');
  jam.maju(750);
  assertClose(p.sisa('a'), 1.5);
  assert(p.izinkan('a') && !p.izinkan('a'), 'satu lolos, berikutnya ditolak');
});
test('Tidak melebihi kapasitas', () => {
  const jam = buatJam();
  const p = new PembatasLaju({ kapasitas: 3, isiPerDetik: 10, jam });
  p.izinkan('a'); jam.maju(60000);
  assertEq(p.sisa('a'), 3);
});
test('Per kunci terisolasi & biaya besar', () => {
  const jam = buatJam();
  const p = new PembatasLaju({ kapasitas: 4, isiPerDetik: 1, jam });
  assert(p.izinkan('x', 4));
  assert(!p.izinkan('x'));
  assert(p.izinkan('y'), 'kunci lain tidak terpengaruh');
  assert(!p.izinkan('z', 5), 'biaya > kapasitas');
  assertEq(p.sisa('z'), 4, 'penolakan tidak mengurangi token');
});
test('Kunci baru = penuh', () => {
  const p = new PembatasLaju({ kapasitas: 9, isiPerDetik: 1, jam: buatJam() });
  assertEq(p.sisa('baru'), 9);
});
`,
}));

C.push(kisah({
  id: 'bs-4-penyusup', lang: 'javascript', track: 'ai', kesulitan: 4, minutes: 40,
  title: 'Memburu penyusup di log',
  cerita: {
    kisah: 'benteng', bab: 4, gaya: 'game',
    pembuka: 'Pertempuran terakhir. Log autentikasi semalam berisi ratusan ribu baris — sebagian rusak, sebagian datang tidak berurutan karena dikirim dari banyak server.\n\nKapten Nara: "Tandai setiap IP yang gagal login 5 kali atau lebih dalam jendela 10 menit. Tapi kalau IP itu berhasil login, kegagalan sebelumnya dimaafkan — mungkin cuma petugas yang lupa sandi. Laporkan kapan tepatnya setiap IP terdeteksi."',
    penutup: 'Tiga IP penyerang terdeteksi dan diblokir otomatis sebelum sempat menebak satu pun sandi. Benteng aman. Kapten Nara menyematkan lencana "Penjaga Benteng" di seragammu.',
  },
  kasus: 'Deteksi brute force dengan sliding window per IP, toleran terhadap log rusak & tidak berurutan.',
  brief: [
    'Setiap baris: [[<waktu ISO> <GAGAL|SUKSES> <ip> <pengguna>]], mis. [[2026-11-20T22:01:05Z GAGAL 10.0.0.5 admin]]. Baris yang tidak sesuai format (waktu tidak valid, status lain, kolom kurang) diabaikan.',
    'Urutkan kejadian menurut waktu (stabil). Per IP, simpan waktu kegagalan; [[SUKSES]] mengosongkan daftar kegagalan IP itu.',
    'IP terdeteksi saat kegagalan ke-n membuat jumlah kegagalan dalam jendela [[(t − 600 detik, t]]] mencapai 5. Catat hanya deteksi PERTAMA per IP.',
    '[[deteksi(baris)]] → array [[{ ip, waktu }]] ([[waktu]] = string ISO asli baris pemicu), urut waktu lalu ip.',
  ],
  konsep: ['Sliding window per kunci dengan antrean waktu: buang yang lebih tua dari t − 600 detik, lalu cek panjangnya.', 'Selalu urutkan log terdistribusi berdasarkan timestamp sebelum analisis berurutan.', '[[Date.parse]] mengembalikan [[NaN]] untuk waktu tidak valid — cara mudah menyaring baris rusak.'],
  standar: ['Toleran baris rusak', 'Satu deteksi per IP', 'O(n log n) untuk 100.000 baris'],
  hints: ['Parse: const [w, status, ip, user] = baris.trim().split(/\\s+/); const t = Date.parse(w); lewati jika isNaN(t) atau status bukan GAGAL/SUKSES atau ip/user kosong.', 'Antrean per IP: while (q.length && q[0] <= t - 600000) q.shift(); — atau pakai indeks awal agar O(1).', 'Simpan Set IP yang sudah terdeteksi.'],
  starter: R`// Pemburu penyusup Benteng Siber

function deteksi(baris) {
  const hasil = [];
  return hasil;
}
`,
  ref: R`// Pemburu penyusup Benteng Siber

const JENDELA_MS = 10 * 60 * 1000;
const AMBANG = 5;

function urai(teks) {
  const bagian = String(teks).trim().split(/\s+/);
  if (bagian.length < 4) return null;
  const [waktu, status, ip, pengguna] = bagian;
  const t = Date.parse(waktu);
  if (Number.isNaN(t) || (status !== 'GAGAL' && status !== 'SUKSES') || !ip || !pengguna) return null;
  return { t, waktu, status, ip };
}

function deteksi(baris) {
  const kejadian = baris.map(urai).filter(Boolean);
  kejadian.sort((a, b) => a.t - b.t);
  const gagal = new Map();
  const sudah = new Set();
  const hasil = [];
  for (const k of kejadian) {
    if (k.status === 'SUKSES') {
      gagal.delete(k.ip);
      continue;
    }
    if (sudah.has(k.ip)) continue;
    let q = gagal.get(k.ip);
    if (!q) {
      q = { daftar: [], awal: 0 };
      gagal.set(k.ip, q);
    }
    q.daftar.push(k.t);
    while (q.daftar[q.awal] <= k.t - JENDELA_MS) q.awal++;
    if (q.daftar.length - q.awal >= AMBANG) {
      sudah.add(k.ip);
      hasil.push({ ip: k.ip, waktu: k.waktu, t: k.t });
    }
  }
  hasil.sort((a, b) => a.t - b.t || (a.ip < b.ip ? -1 : a.ip > b.ip ? 1 : 0));
  return hasil.map(({ ip, waktu }) => ({ ip, waktu }));
}
`,
  tests: R`
const L = (w, s, ip, u) => w + ' ' + s + ' ' + ip + ' ' + (u || 'admin');
const LOG = [
  L('2026-11-20T22:00:00Z', 'GAGAL', '10.0.0.5'),
  L('2026-11-20T22:01:00Z', 'GAGAL', '10.0.0.5'),
  L('2026-11-20T22:03:00Z', 'GAGAL', '10.0.0.5'),
  L('2026-11-20T22:04:30Z', 'GAGAL', '10.0.0.5'),
  'baris rusak tanpa format',
  L('2026-11-20T22:06:00Z', 'GAGAL', '10.0.0.5'),
  L('2026-11-20T22:02:00Z', 'GAGAL', '172.16.4.2', 'nara'),
  L('2026-11-20T22:02:30Z', 'GAGAL', '172.16.4.2', 'nara'),
  L('2026-11-20T22:03:00Z', 'SUKSES', '172.16.4.2', 'nara'),
  L('2026-11-20T22:04:00Z', 'GAGAL', '172.16.4.2', 'nara'),
  L('bukan-waktu', 'GAGAL', '9.9.9.9'),
  L('2026-11-20T22:05:00Z', 'MUNGKIN', '9.9.9.9'),
];

test('Satu penyerang terdeteksi tepat waktu', () => {
  assertEq(deteksi(LOG), [{ ip: '10.0.0.5', waktu: '2026-11-20T22:06:00Z' }]);
});
test('Jendela 10 menit (kegagalan lama kedaluwarsa)', () => {
  const log = ['22:00', '22:03', '22:06', '22:09', '22:10:01', '22:12'].map((j) => L('2026-11-20T' + (j.length === 5 ? j + ':00' : j) + 'Z', 'GAGAL', '1.1.1.1'));
  assertEq(deteksi(log), [{ ip: '1.1.1.1', waktu: '2026-11-20T22:12:00Z' }]);
});
test('Log tidak berurutan diurutkan dulu', () => {
  const urut = [0, 1, 2, 3, 4].map((m) => L('2026-11-20T23:0' + m + ':00Z', 'GAGAL', '5.5.5.5'));
  assertEq(deteksi([urut[4], urut[1], urut[3], urut[0], urut[2]]), [{ ip: '5.5.5.5', waktu: '2026-11-20T23:04:00Z' }]);
});
test('SUKSES memaafkan kegagalan sebelumnya', () => {
  const log = [0, 1, 2, 3].map((m) => L('2026-11-20T10:0' + m + ':00Z', 'GAGAL', '8.8.4.4'));
  log.push(L('2026-11-20T10:05:00Z', 'SUKSES', '8.8.4.4'), L('2026-11-20T10:06:00Z', 'GAGAL', '8.8.4.4'));
  assertEq(deteksi(log), []);
});
test('Urut waktu lalu IP; satu laporan per IP', () => {
  const log = [];
  for (const ip of ['10.9.9.9', '10.1.1.1']) for (let m = 0; m < 7; m++) log.push(L('2026-11-20T12:0' + m + ':00Z', 'GAGAL', ip));
  assertEq(deteksi(log), [{ ip: '10.1.1.1', waktu: '2026-11-20T12:04:00Z' }, { ip: '10.9.9.9', waktu: '2026-11-20T12:04:00Z' }]);
});
test('100.000 baris cepat', () => {
  const log = [];
  const t0 = Date.parse('2026-11-20T00:00:00Z');
  for (let i = 0; i < 100000; i++) log.push(L(new Date(t0 + i * 7000).toISOString(), i % 3 ? 'GAGAL' : 'SUKSES', '10.0.' + (i % 50) + '.1'));
  const mulai = Date.now();
  const h = deteksi(log);
  assert(Array.isArray(h) && Date.now() - mulai < 3000, 'harus selesai < 3 detik');
});
`,
}));

C.push(kisah({
  id: 'bs-5-inventori', lang: 'javascript', track: 'fondasi', kesulitan: 1, minutes: 8,
  title: 'Gudang senjata benteng',
  cerita: {
    kisah: 'benteng', bab: 5, gaya: 'lanjutkan',
    pembuka: 'Usai serangan, Kapten Nara memintamu menginventarisasi gudang perlengkapan. Datanya sudah ada dalam bentuk array objek, tapi laporan otomatisnya belum selesai ditulis.\n\n"Aku cuma butuh tiga hal: daftar nama perangkat pertahanan, total beratnya, dan barang paling berharga."',
    penutup: 'Laporan inventaris rapi dalam tiga baris kode. Kapten Nara bergumam, "filter, map, reduce... seperti tiga penjaga gerbang."',
  },
  kasus: 'Latihan array method: filter, map, reduce.',
  brief: [
    '[[namaPertahanan(tas)]]: ambil item dengan [[jenis === "pertahanan"]], kembalikan namanya saja (pakai [[filter]] lalu [[map]]).',
    '[[totalBerat(tas)]]: jumlah semua [[berat]] (pakai [[reduce]] dengan nilai awal 0).',
    '[[palingBerharga(tas)]] sudah jadi.',
  ],
  konsep: ['[[filter]] memilih, [[map]] mengubah bentuk, [[reduce]] meringkas jadi satu nilai.', 'Method chaining: [[arr.filter(...).map(...)]] membaca seperti kalimat.'],
  standar: ['Tidak memakai for manual', 'Tidak mengubah array masukan'],
  hints: ["return tas.filter((x) => x.jenis === 'pertahanan').map((x) => x.nama);", 'return tas.reduce((jumlah, x) => jumlah + x.berat, 0);'],
  starter: R`// Laporan inventaris gudang benteng

function namaPertahanan(tas) {
  // TODO: filter jenis 'pertahanan', lalu map ke nama
  return [];
}

function totalBerat(tas) {
  // TODO: reduce untuk menjumlahkan berat (nilai awal 0)
  return 0;
}

function palingBerharga(tas) {
  return [...tas].sort((a, b) => b.nilai - a.nilai)[0] || null;
}
`,
  ref: R`// Laporan inventaris gudang benteng

function namaPertahanan(tas) {
  return tas.filter((x) => x.jenis === 'pertahanan').map((x) => x.nama);
}

function totalBerat(tas) {
  return tas.reduce((jumlah, x) => jumlah + x.berat, 0);
}

function palingBerharga(tas) {
  return [...tas].sort((a, b) => b.nilai - a.nilai)[0] || null;
}
`,
  tests: R`
const GUDANG = [
  { nama: 'Firewall portabel', jenis: 'pertahanan', berat: 12, nilai: 900 },
  { nama: 'Kunci YubiKey', jenis: 'pertahanan', berat: 0.5, nilai: 250 },
  { nama: 'Server cadangan', jenis: 'perangkat', berat: 30, nilai: 1500 },
  { nama: 'Honeypot', jenis: 'pertahanan', berat: 4, nilai: 400 },
];

test('Nama perangkat pertahanan', () => {
  assertEq(namaPertahanan(GUDANG), ['Firewall portabel', 'Kunci YubiKey', 'Honeypot']);
});
test('Total berat', () => {
  assertClose(totalBerat(GUDANG), 46.5);
});
test('Array kosong', () => {
  assertEq(namaPertahanan([]), []);
  assertEq(totalBerat([]), 0);
  assertEq(palingBerharga([]), null);
});
test('Barang paling berharga & masukan tidak berubah', () => {
  const salinan = JSON.stringify(GUDANG);
  assertEq(palingBerharga(GUDANG).nama, 'Server cadangan');
  namaPertahanan(GUDANG); totalBerat(GUDANG);
  assertEq(JSON.stringify(GUDANG), salinan);
});
`,
}));

C.push(kisah({
  id: 'bs-6-papan', lang: 'javascript', track: 'fondasi', kesulitan: 2, minutes: 18,
  title: 'Papan peringkat latihan siber',
  cerita: {
    kisah: 'benteng', bab: 6, gaya: 'teka-teki',
    pembuka: 'Benteng mengadakan lomba Capture The Flag antar regu. Papan peringkat di aula masih diisi manual dan selalu jadi bahan debat.\n\nAturan juri: skor tertinggi di atas; skor sama → yang menyelesaikan lebih CEPAT di atas; masih sama → urut nama. Peserta dengan skor DAN waktu sama berbagi peringkat (gaya olimpiade: 1, 1, 3).',
    penutup: 'Papan peringkat digital menyala di aula. Tidak ada lagi debat — semua orang bisa melihat aturannya bekerja. Regumu, omong-omong, masuk tiga besar.',
  },
  kasus: 'Sorting multi-kunci dan competition ranking.',
  brief: [
    '[[peringkat(peserta)]]: [[peserta]] = array [[{ nama, skor, waktu }]] (waktu dalam detik, kecil = lebih cepat). Kembalikan array baru [[{ peringkat, nama, skor }]] terurut sesuai aturan juri.',
    'Peringkat kompetisi: peserta dengan skor & waktu sama mendapat peringkat sama; peserta berikutnya melompat (1, 1, 3).',
    '[[perubahan(lama, baru)]]: dua hasil [[peringkat()]] → objek [[{ nama: selisih }]] untuk nama yang ada di keduanya; selisih positif = naik ([[lama − baru]]).',
  ],
  konsep: ['Comparator multi-kunci: [[b.skor - a.skor || a.waktu - b.waktu || a.nama.localeCompare(b.nama)]].', 'Competition ranking: peringkat = indeks + 1, kecuali sama dengan peserta sebelumnya.', 'Jangan [[sort]] array masukan langsung — salin dulu ([[[...arr]]]).'],
  standar: ['Tidak memutasi masukan', 'Peringkat seri benar'],
  hints: ['const urut = [...peserta].sort((a, b) => b.skor - a.skor || a.waktu - b.waktu || a.nama.localeCompare(b.nama));', 'peringkat = (i > 0 && sama dengan urut[i-1]) ? hasil[i-1].peringkat : i + 1', "const peta = new Map(lama.map((x) => [x.nama, x.peringkat]));"],
  starter: R`// Papan peringkat CTF Benteng

function peringkat(peserta) {
  return [];
}

function perubahan(lama, baru) {
  return {};
}
`,
  ref: R`// Papan peringkat CTF Benteng

function peringkat(peserta) {
  const urut = [...peserta].sort(
    (a, b) => b.skor - a.skor || a.waktu - b.waktu || a.nama.localeCompare(b.nama),
  );
  const hasil = [];
  urut.forEach((p, i) => {
    const sebelum = urut[i - 1];
    const seri = sebelum && sebelum.skor === p.skor && sebelum.waktu === p.waktu;
    hasil.push({ peringkat: seri ? hasil[i - 1].peringkat : i + 1, nama: p.nama, skor: p.skor });
  });
  return hasil;
}

function perubahan(lama, baru) {
  const awal = new Map(lama.map((x) => [x.nama, x.peringkat]));
  const keluar = {};
  for (const x of baru) {
    if (awal.has(x.nama)) keluar[x.nama] = awal.get(x.nama) - x.peringkat;
  }
  return keluar;
}
`,
  tests: R`
const P = [
  { nama: 'Regu Elang', skor: 900, waktu: 3600 },
  { nama: 'Regu Badak', skor: 1200, waktu: 4000 },
  { nama: 'Regu Cendrawasih', skor: 900, waktu: 3600 },
  { nama: 'Regu Anoa', skor: 900, waktu: 3000 },
  { nama: 'Regu Komodo', skor: 500, waktu: 2000 },
];

test('Urutan & peringkat kompetisi', () => {
  assertEq(peringkat(P), [
    { peringkat: 1, nama: 'Regu Badak', skor: 1200 },
    { peringkat: 2, nama: 'Regu Anoa', skor: 900 },
    { peringkat: 3, nama: 'Regu Cendrawasih', skor: 900 },
    { peringkat: 3, nama: 'Regu Elang', skor: 900 },
    { peringkat: 5, nama: 'Regu Komodo', skor: 500 },
  ]);
});
test('Masukan tidak berubah', () => {
  const s = JSON.stringify(P);
  peringkat(P);
  assertEq(JSON.stringify(P), s);
});
test('Perubahan peringkat', () => {
  const lama = peringkat(P);
  const baru = peringkat(P.map((p) => (p.nama === 'Regu Komodo' ? { ...p, skor: 1300 } : p)).concat([{ nama: 'Regu Baru', skor: 1, waktu: 1 }]));
  assertEq(perubahan(lama, baru), { 'Regu Komodo': 4, 'Regu Badak': -1, 'Regu Anoa': -1, 'Regu Cendrawasih': -1, 'Regu Elang': -1 });
});
test('Kosong', () => {
  assertEq(peringkat([]), []);
  assertEq(perubahan([], []), {});
});
`,
}));

export default C;
