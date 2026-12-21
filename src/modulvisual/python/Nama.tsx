/** Visual (gaya kurz): di Python nama adalah LABEL yang menunjuk objek. Objek = planet kecil berwarna sesuai type
 * yang melayang di awan memori; nama = pil label terang dengan garis penunjuk. Rebinding memindahkan label; objek yang
 * tak lagi ditunjuk tersedot ke lubang hitam garbage collector. f-string = kapal kargo dengan slot yang diisi nilai;
 * konversi type = gerbang cincin yang mengubah planet (atau menolaknya dengan ValueError); constant = label emas. */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { Awan, Benda, DepanKurz, KODE, Kamera, Keterangan, LatarKurz, Layar, PALET, Penunjuk, Pil, POP, Semburat, warnaPil, type BarisLayar } from './kurz';

type Tipe = 'str' | 'int' | 'float';
type O = { id: string; nilai: string; tipe: Tipe; x: number; y: number; mati?: boolean; sorot?: boolean };
type T = { nama: string; ke: string; x: number; y: number; konstan?: boolean };
type Slot = { teks: string } | { ekspr: string; isi?: string; tipe?: Tipe };
type S = {
  kam: { x: number; y: number; z: number }; ket?: string; tag?: string; layar: BarisLayar[];
  obj: O[]; label: T[]; gc?: boolean;
  kapal?: Slot[];
  gerbang?: { fungsi: string; masuk?: O; keluar?: O; gagal?: boolean };
};

const GC = { x: 478, y: 336 };
const WARNA_TAG = [warnaPil.biru, warnaPil.magenta, warnaPil.ungu, warnaPil.toska];

function Planet({ o }: { o: O }) {
  const r = 34;
  const jenis = o.tipe === 'int' ? 'bercak' : o.tipe === 'float' ? 'pita' : 'benua';
  const uk = Math.min(18, (r * 2.3) / Math.max(o.nilai.length, 1));
  return (
    <motion.g initial={{ x: o.x, y: o.y - 90, scale: 0, opacity: 0 }}
      animate={o.mati ? { x: [o.x, (o.x + GC.x) / 2 + 40, GC.x], y: [o.y, (o.y + GC.y) / 2 - 10, GC.y], scale: [1, 0.6, 0], rotate: [0, 200, 520], opacity: [1, 1, 0] } : { x: o.x, y: o.y, scale: o.sorot ? 1.12 : 1, opacity: 1, rotate: 0 }}
      exit={{ scale: 0, opacity: 0 }} transition={o.mati ? { duration: 1.6, delay: 0.5, ease: [0.5, 0, 0.6, 1] } : { type: 'spring', stiffness: 130, damping: 12 }}>
      <motion.g animate={{ y: [0, -4, 0] }} transition={{ duration: 3 + o.nilai.length * 0.2, repeat: Infinity, ease: 'easeInOut' }}>
        <Benda x={0} y={0} r={r} palet={PALET[o.tipe]} jenis={jenis} cincin={o.tipe === 'int'} malam={0.55}>
          <text textAnchor="middle" y={uk * 0.36} fontSize={uk} fontWeight={700} fill="#fff" fontFamily={KODE} style={{ paintOrder: 'stroke', stroke: '#140c3f', strokeWidth: 4 }}>{o.nilai}</text>
        </Benda>
        <Pil x={0} y={r + 24} teks={o.tipe} warna={PALET[o.tipe][1]} arah="tengah" mono ekor="atas" />
      </motion.g>
    </motion.g>
  );
}

function LubangHitam() {
  return (
    <g transform={`translate(${GC.x} ${GC.y})`}>
      <ellipse rx={64} ry={18} fill="#ff8a4b" opacity={0.12} />
      <ellipse rx={58} ry={16} fill="none" stroke="#ff8a4b" strokeWidth={7} opacity={0.55} />
      <motion.ellipse rx={44} ry={12} fill="none" stroke="#ffc93b" strokeWidth={4} strokeDasharray="10 8" opacity={0.85} animate={{ strokeDashoffset: [0, -36] }} transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }} />
      <motion.ellipse rx={30} ry={8} fill="none" stroke="#fff1b8" strokeWidth={2} strokeDasharray="4 6" animate={{ strokeDashoffset: [0, -20] }} transition={{ duration: 0.5, repeat: Infinity, ease: 'linear' }} />
      <circle r={19} fill="#05020f" />
      <circle r={21} fill="none" stroke="#ffd0a8" strokeWidth={2} opacity={0.8} />
      <Pil x={0} y={36} teks="garbage collector" warna={warnaPil.abu} arah="tengah" />
    </g>
  );
}

function Kapal({ slot }: { slot: Slot[] }) {
  let x = 22;
  const isi = slot.map((b) => {
    const t = 'teks' in b ? b.teks : b.isi ?? `{${b.ekspr}}`;
    const w = 'teks' in b ? t.length * 9.4 : t.length * 9.4 + 18;
    const el = { b, t, x, w };
    x += w + 4;
    return el;
  });
  const lebar = x + 22;
  return (
    <motion.g initial={{ x: -lebar, y: 120 }} animate={{ x: 400 - lebar / 2, y: 120 }} transition={{ type: 'spring', stiffness: 60, damping: 13 }}>
      <motion.g animate={{ y: [0, -4, 0], rotate: [-0.6, 0.6, -0.6] }} transition={{ duration: 3.4, repeat: Infinity }}>
        <path d={`M -26 0 L 0 -22 L ${lebar} -22 Q ${lebar + 30} 0 ${lebar} 22 L 0 22 Z`} fill="#2b74e0" />
        <path d={`M -26 0 L 0 -22 L ${lebar * 0.4} -22 L ${lebar * 0.4} 22 L 0 22 Z`} fill="#1c1653" opacity={0.3} />
        <rect x={lebar * 0.55} y={-17} width={lebar * 0.35} height={5} rx={2.5} fill="#fff" opacity={0.35} />
        <motion.path d="M -26 -8 L -56 0 L -26 8 Z" fill="#ffc93b" animate={{ scaleX: [1, 1.5, 1], opacity: [1, 0.6, 1] }} transition={{ duration: 0.35, repeat: Infinity }} style={{ originX: 1, originY: 0.5 }} />
        <text x={2} y={6} fontSize={16} fontWeight={700} fill="#c6e4ff" fontFamily={KODE}>f</text>
        {isi.map(({ b, t, x: xx, w }, k) => (
          'teks' in b ? <text key={k} x={xx} y={6} fontSize={15} fontWeight={700} fill="#e6f1ff" fontFamily={KODE} style={{ whiteSpace: 'pre' }}>{t}</text> : (
            <g key={k} transform={`translate(${xx} 0)`}>
              <rect y={-14} width={w} height={28} rx={9} fill={b.isi ? PALET[b.tipe ?? 'str'][0] : '#0c1f4a'} stroke={b.isi ? 'none' : '#ffc93b'} strokeDasharray="4 3" strokeWidth={2} />
              <motion.text key={t} x={w / 2} y={5} textAnchor="middle" fontSize={14} fontWeight={700} fill={b.isi ? '#14102a' : '#ffc93b'} fontFamily={KODE} initial={b.isi ? { opacity: 0, scale: 1.8 } : false} animate={{ opacity: 1, scale: 1 }} style={{ originX: 0.5, originY: 0.5 }}>{t}</motion.text>
              {b.isi && <Semburat x={w / 2} y={0} warna={PALET[b.tipe ?? 'str'][0]} r={30} />}
            </g>
          )
        ))}
      </motion.g>
    </motion.g>
  );
}

function Gerbang({ g }: { g: NonNullable<S['gerbang']> }) {
  const cx = 400, cy = 200;
  const warna = g.gagal ? '#ff3d6e' : '#2fe0d9';
  return (
    <g>
      <g transform={`translate(${cx} ${cy})`}>
        <motion.ellipse rx={22} ry={64} fill="none" stroke={warna} strokeWidth={10} opacity={0.25} animate={{ ry: [64, 70, 64] }} transition={{ duration: 1.4, repeat: Infinity }} />
        <ellipse rx={18} ry={58} fill="#0c0830" />
        <motion.ellipse rx={18} ry={58} fill="none" stroke={warna} strokeWidth={4} strokeDasharray="12 8" animate={{ strokeDashoffset: [0, -40] }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
        <Pil x={0} y={-82} teks={`${g.fungsi}()`} warna={g.gagal ? warnaPil.merah : '#139c99'} arah="tengah" mono />
      </g>
      <AnimatePresence>
        {g.masuk && (
          <motion.g key={`m-${g.masuk.nilai}-${g.gagal}`} initial={{ x: 250, y: cy, opacity: 0 }} animate={g.gagal ? { x: [250, cx - 30, 240, 250], y: cy, opacity: 1, rotate: [0, 0, -12, 0] } : { x: [250, cx], y: cy, opacity: [1, 0], scale: [1, 0.5] }} transition={{ duration: g.gagal ? 1.1 : 0.9, ease: 'easeInOut' }}>
            <Benda x={0} y={0} r={30} palet={PALET[g.masuk.tipe]} jenis="benua"><text textAnchor="middle" y={5} fontSize={14} fontWeight={700} fill="#fff" fontFamily={KODE} style={{ paintOrder: 'stroke', stroke: '#140c3f', strokeWidth: 4 }}>{g.masuk.nilai}</text></Benda>
          </motion.g>
        )}
      </AnimatePresence>
      {g.keluar && (
        <motion.g key={`k-${g.keluar.nilai}`} initial={{ x: cx, y: cy, scale: 0.3, opacity: 0 }} animate={{ x: 555, y: cy, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 11, delay: 0.75 }}>
          <Benda x={0} y={0} r={30} palet={PALET[g.keluar.tipe]} jenis={g.keluar.tipe === 'float' ? 'pita' : 'bercak'} cincin={g.keluar.tipe === 'int'}><text textAnchor="middle" y={5} fontSize={14} fontWeight={700} fill="#fff" fontFamily={KODE} style={{ paintOrder: 'stroke', stroke: '#140c3f', strokeWidth: 4 }}>{g.keluar.nilai}</text></Benda>
          <Pil x={0} y={52} teks={g.keluar.tipe} warna={PALET[g.keluar.tipe][1]} arah="tengah" mono />
        </motion.g>
      )}
      {g.keluar && <g key={`s-${g.keluar.nilai}`}><Semburat x={cx} y={cy} warna="#2fe0d9" r={60} /></g>}
      {g.gagal && <Pil key="err" x={cx} y={cy + 92} teks="ValueError" warna={warnaPil.merah} arah="tengah" besar mono tunda={0.6} />}
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  const pos = new Map(s.obj.map((o) => [o.id, o]));
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <LatarKurz benih={23} tema="ungu" kam={s.kam} />
      <Kamera fx={s.kam.x} fy={s.kam.y} z={s.kam.z} denyut={s.tag}>
        {/* awan memori */}
        <ellipse cx={290} cy={300} rx={270} ry={100} fill="#5a2fd6" opacity={0.22} style={{ filter: 'blur(18px)' }} />
        <ellipse cx={290} cy={300} rx={190} ry={60} fill="#7a3cff" opacity={0.18} style={{ filter: 'blur(14px)' }} />
        <text x={48} y={392} fontSize={11} fontWeight={600} fill="#8d7dff" fontFamily={POP}>ruang objek (memori)</text>
        {s.gc && <LubangHitam />}
        <AnimatePresence>{s.obj.map((o) => <Planet key={o.id} o={o} />)}</AnimatePresence>
        {s.label.map((t, k) => {
          const o = pos.get(t.ke);
          return o && !o.mati ? <Penunjuk key={`p-${t.nama}`} dari={{ x: t.x, y: t.y + 28 }} ke={{ x: o.x, y: o.y - 36 }} warna={t.konstan ? '#ffc93b' : WARNA_TAG[k % 4]} /> : null;
        })}
        {s.label.map((t, k) => (
          <motion.g key={t.nama} initial={{ x: t.x, y: t.y - 40, opacity: 0 }} animate={{ x: t.x, y: t.y, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 12, delay: k * 0.08 }}>
            <motion.g animate={{ rotate: [-2, 2, -2] }} transition={{ duration: 3.2 + k * 0.3, repeat: Infinity, ease: 'easeInOut' }}>
              <Pil x={0} y={0} teks={t.nama} warna={t.konstan ? warnaPil.kuning : WARNA_TAG[k % 4]} tinta={t.konstan ? '#2a1250' : '#fff'} arah="tengah" besar mono ikon={t.konstan ? '🔒' : undefined} ekor="bawah" />
            </motion.g>
          </motion.g>
        ))}
        {s.kapal && <Kapal slot={s.kapal} />}
        {s.gerbang && <Gerbang g={s.gerbang} />}
        <Layar x={582} y={268} w={196} h={108} baris={s.layar} />
        {s.tag && <Pil key={s.tag} x={400} y={44} teks={s.tag} warna={warnaPil.merah} arah="tengah" besar ikon="✓" />}
        <Awan y={448} warna="#120a45" tepi="#e0338a" benih={4} />
      </Kamera>
      <DepanKurz kam={s.kam} benih={13} />
      <Keterangan teks={s.ket} />
    </svg>
  );
}

const SEMUA = { x: 400, y: 225, z: 1 };

function skAssign(): Skenario<S> {
  const nama: O = { id: 'a', nilai: '"Sari"', tipe: 'str', x: 130, y: 290 };
  const umur: O = { id: 'b', nilai: '16', tipe: 'int', x: 280, y: 310 };
  const tinggi: O = { id: 'c', nilai: '1.58', tipe: 'float', x: 420, y: 285 };
  const tg = [{ nama: 'nama', ke: 'a', x: 120, y: 120 }, { nama: 'umur', ke: 'b', x: 285, y: 140 }, { nama: 'tinggi', ke: 'c', x: 440, y: 120 }];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Sisi kanan `=` dijalankan **lebih dulu**: Python membuat objek string `"Sari"` di memori. Belum ada nama apa pun.', s: { kam: { x: 160, y: 260, z: 1.5 }, ket: 'objek lahir lebih dulu', obj: [nama], label: [], layar: [] } },
    { baris: [1], kata: 'Baru kemudian label `nama` ditempel dan menunjuk objek itu. Variable di Python = **nama yang menunjuk objek**, bukan kotak berisi nilai.', mood: 'bangga', efek: 'percik', s: { kam: { x: 160, y: 210, z: 1.4 }, ket: 'variable = label yang menunjuk', obj: [nama], label: [tg[0]!], layar: [] } },
    { baris: [2, 3], kata: 'Setiap objek membawa **type**-nya sendiri: `16` adalah `int` (planet bercincin), `1.58` adalah `float` (planet bergaris). Labelnya sendiri tidak punya type.', mood: 'mikir', s: { kam: { x: 290, y: 220, z: 1.12 }, ket: 'type melekat pada objek', obj: [nama, umur, tinggi], label: tg, layar: [] } },
    { baris: [4], kata: '`print(nama, umur)` mengikuti garis label ke objeknya lalu mencetak nilainya.', efek: 'percik', s: { kam: SEMUA, ket: 'ikuti label → ambil nilai', obj: [{ ...nama, sorot: true }, { ...umur, sorot: true }, tinggi], label: tg, layar: ['Sari 16'] } },
    { baris: [5], kata: '`kakak = nama` **tidak menyalin** string. Label kedua menunjuk objek yang **sama**: satu objek, dua nama.', mood: 'kaget', efek: 'percik', s: { kam: { x: 290, y: 235, z: 1.08 }, ket: 'satu objek, dua label', tag: 'bukan salinan', obj: [{ ...nama, sorot: true }, umur, tinggi], label: [...tg, { nama: 'kakak', ke: 'a', x: 70, y: 190 }], layar: ['Sari 16'] } },
  ];
  return { id: 'variable', nama: 'variable = label', kode: `nama = "Sari"
umur = 16
tinggi = 1.58
print(nama, umur)
kakak = nama`, langkah: L };
}

function skUbah(): Skenario<S> {
  const s5: O = { id: 'x5', nilai: '5', tipe: 'int', x: 150, y: 290 };
  const s8: O = { id: 'x8', nilai: '8', tipe: 'int', x: 290, y: 300 };
  const s16: O = { id: 'x16', nilai: '16', tipe: 'int', x: 400, y: 280 };
  const L: Langkah<S>[] = [
    { baris: [1], kata: '`skor = 5`: label `skor` menunjuk objek 5.', s: { kam: { x: 170, y: 230, z: 1.35 }, ket: 'skor → 5', obj: [s5], label: [{ nama: 'skor', ke: 'x5', x: 150, y: 140 }], layar: [], gc: true } },
    { baris: [2], kata: '`skor = skor + 3`: sisi kanan dihitung dari nilai lama, menghasilkan objek **baru** 8.', mood: 'mikir', s: { kam: { x: 230, y: 250, z: 1.3 }, ket: 'skor + 3 → objek baru', obj: [{ ...s5, sorot: true }, s8], label: [{ nama: 'skor', ke: 'x5', x: 150, y: 140 }], layar: [], gc: true } },
    { baris: [2], kata: 'Label `skor` **dipindah** ke 8. Objek 5 tidak berubah (int tidak bisa diubah), ia hanya ditinggalkan…', mood: 'kaget', efek: 'percik', s: { kam: { x: 300, y: 250, z: 1.15 }, ket: 'label pindah, objek lama ditinggal', obj: [s5, s8], label: [{ nama: 'skor', ke: 'x8', x: 290, y: 140 }], layar: [], gc: true } },
    { baris: [2], kata: '…dan objek yang tidak ditunjuk label mana pun disedot **garbage collector** untuk mengosongkan memori.', s: { kam: { x: 380, y: 300, z: 1.2 }, ket: 'tanpa label → dibersihkan', obj: [{ ...s5, mati: true }, s8], label: [{ nama: 'skor', ke: 'x8', x: 290, y: 140 }], layar: [], gc: true } },
    { baris: [3], kata: '`skor *= 2` adalah singkatan `skor = skor * 2`. Hasilnya sama: objek baru 16, label pindah, 8 disedot.', efek: 'percik', s: { kam: SEMUA, ket: 'skor *= 2', obj: [{ ...s8, mati: true }, s16], label: [{ nama: 'skor', ke: 'x16', x: 400, y: 140 }], layar: [], gc: true } },
    { baris: [4], kata: 'Yang tersisa hanya objek 16 yang ditunjuk `skor`.', mood: 'bangga', efek: 'sukses', s: { kam: SEMUA, ket: 'skor → 16', tag: 'skor = 16', obj: [s16], label: [{ nama: 'skor', ke: 'x16', x: 400, y: 140 }], layar: ['16'], gc: true } },
  ];
  return { id: 'ubah', nama: 'mengubah variable', kode: `skor = 5
skor = skor + 3
skor *= 2
print(skor)`, langkah: L };
}

function skFstring(): Skenario<S> {
  const o: O[] = [{ id: 'n', nilai: '"Bima"', tipe: 'str', x: 170, y: 300 }, { id: 'h', nilai: '12500', tipe: 'int', x: 330, y: 300 }];
  const lb: T[] = [{ nama: 'nama', ke: 'n', x: 120, y: 214 }, { nama: 'harga', ke: 'h', x: 400, y: 214 }];
  const kp = (a?: string, b?: string): Slot[] => [{ ekspr: 'nama', isi: a, tipe: 'str' }, { teks: ' bayar Rp' }, { ekspr: 'harga:,', isi: b, tipe: 'int' }];
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: 'Dua objek: sebuah nama dan sebuah harga.', s: { kam: { x: 260, y: 270, z: 1.2 }, ket: 'dua objek di memori', obj: o, label: lb, layar: [] } },
    { baris: [3], kata: 'Huruf `f` di depan kutip membuat **f-string**: kapal kargo berisi teks dengan slot `{ }` yang masih kosong.', mood: 'mikir', s: { kam: { x: 400, y: 150, z: 1.3 }, ket: 'f-string = teks + slot { }', obj: o, label: lb, layar: [], kapal: kp() } },
    { baris: [3], kata: 'Slot pertama: ekspresi `nama` dihitung → `Bima` dimuat.', efek: 'percik', s: { kam: { x: 400, y: 150, z: 1.3 }, ket: '{nama} → Bima', obj: [{ ...o[0]!, sorot: true }, o[1]!], label: lb, layar: [], kapal: kp('Bima') } },
    { baris: [3], kata: 'Slot kedua memakai *format spec* `:,` → angka diberi pemisah ribuan: `12,500`.', mood: 'kaget', efek: 'percik', s: { kam: { x: 400, y: 150, z: 1.3 }, ket: '{harga:,} → 12,500', obj: [o[0]!, { ...o[1]!, sorot: true }], label: lb, layar: [], kapal: kp('Bima', '12,500') } },
    { baris: [4], kata: 'Hasilnya satu string utuh. Di dalam `{ }` boleh ekspresi apa saja: `{harga * 2}`, atau `{nilai:.2f}` untuk dua desimal.', mood: 'bangga', efek: 'sukses', s: { kam: SEMUA, ket: 'satu string utuh', tag: 'f-string', obj: o, label: lb, layar: ['Bima bayar Rp12,500'], kapal: kp('Bima', '12,500') } },
  ];
  return { id: 'fstring', nama: 'f-string', kode: `nama = "Bima"
harga = 12500
pesan = f"{nama} bayar Rp{harga:,}"
print(pesan)`, langkah: L };
}

function skTipe(): Skenario<S> {
  const teks: O = { id: 't', nilai: '"42"', tipe: 'str', x: 120, y: 300 };
  const pi: O = { id: 'p', nilai: '3.14', tipe: 'float', x: 300, y: 320 };
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Input dari pengguna selalu string. `"42"` terlihat seperti angka, tetapi type-nya `str`: `"42" + 1` akan error.', mood: 'mikir', s: { kam: { x: 160, y: 250, z: 1.4 }, ket: '"42" masih str', obj: [teks], label: [{ nama: 'masukan', ke: 't', x: 120, y: 160 }], layar: [] } },
    { baris: [2], kata: '`int()` adalah **gerbang konversi**: objek string masuk, keluar **objek int baru**. Yang lama tidak berubah.', efek: 'percik', s: { kam: { x: 420, y: 210, z: 1.25 }, ket: 'int("42") → 42', obj: [teks], label: [{ nama: 'masukan', ke: 't', x: 120, y: 160 }], layar: [], gerbang: { fungsi: 'int', masuk: teks, keluar: { id: 'a', nilai: '42', tipe: 'int', x: 0, y: 0 } } } },
    { baris: [3], kata: 'Sekarang bisa dihitung, dan `type(angka)` memastikan type-nya.', mood: 'bangga', s: { kam: SEMUA, ket: "type → <class 'int'>", obj: [teks], label: [{ nama: 'masukan', ke: 't', x: 120, y: 160 }], layar: ["<class 'int'>"], gerbang: { fungsi: 'int', keluar: { id: 'a', nilai: '42', tipe: 'int', x: 0, y: 0 } } } },
    { baris: [4], kata: '`int("abc")` tidak bisa: gerbang memerah dan menolak dengan **ValueError**.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { kam: { x: 400, y: 230, z: 1.25 }, ket: 'int("abc") → ValueError', obj: [], label: [], layar: ["<class 'int'>"], gerbang: { fungsi: 'int', masuk: { id: 'abc', nilai: '"abc"', tipe: 'str', x: 0, y: 0 }, gagal: true } } },
    { baris: [6, 7], kata: '**Constant** ditulis HURUF_BESAR (label emas). Python tidak menguncinya, tetapi itu janji antar-programmer: nilai ini tidak diubah. `float()` dan `str()` bekerja seperti `int()`.', mood: 'jelas', efek: 'sukses', s: { kam: SEMUA, ket: 'HURUF_BESAR = constant', tag: 'type & constant', obj: [teks, pi], label: [{ nama: 'masukan', ke: 't', x: 120, y: 160 }, { nama: 'PI', ke: 'p', x: 300, y: 180, konstan: true }], layar: ["<class 'int'>", '45.14'] } },
  ];
  return { id: 'tipe', nama: 'type & conversion', kode: `masukan = "42"
angka = int(masukan)
print(type(angka))
# int("abc") -> ValueError

PI = 3.14
print(float(angka) + PI)`, langkah: L };
}

const DAFTAR = [skAssign(), skUbah(), skFstring(), skTipe()];

export default function Nama({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py kurz judul="Nama, label, dan objek" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
