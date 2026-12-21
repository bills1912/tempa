/** Visual: di Python nama adalah LABEL yang ditempel ke objek, bukan kotak. Objek melayang seperti planet di
 * ruang memori; label digantung dengan tali. Skenario: assignment, rebinding & +=, f-string (lubang template
 * terisi), konversi type (mesin pengubah), constant. */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { DefPanah, Gir, Label, MONO, Objek, T, TerminalPy, warnaTipe } from './bersama';

type O = { id: string; nilai: string; tipe: string; x: number; y: number; mati?: boolean; sorot?: boolean };
type L = { nama: string; ke: string; x: number; y: number; konstan?: boolean };
type Lubang = { teks: string } | { ekspr: string; isi?: string; tipe?: string };
type S = { objek: O[]; label: L[]; out: string[]; template?: Lubang[]; mesin?: { masuk: string; keluar?: string; tipeMasuk: string; tipeKeluar: string; fungsi: string; gagal?: boolean }; sampah?: boolean };

function Gambar({ s }: { s: S }) {
  const pos = new Map(s.objek.map((o) => [o.id, o]));
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <DefPanah />
      {/* zona memori */}
      <ellipse cx={270} cy={300} rx={250} ry={110} fill="#1b2150" opacity={0.55} />
      <ellipse cx={270} cy={300} rx={250} ry={110} fill="none" stroke="#7d97ff" strokeOpacity={0.25} strokeDasharray="4 8" />
      <T x={40} y={420} ukuran={10.5} warna="#7d97ff" opacity={0.8}>ruang objek (memori)</T>
      <T x={40} y={40} ukuran={10.5} warna="#94a3b8">nama (label)</T>
      {s.sampah && (
        <g transform="translate(470 370)">
          <motion.g animate={{ rotate: [0, -4, 4, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
            <rect x={-22} y={-10} width={44} height={40} rx={8} fill="#334155" />
            <rect x={-26} y={-16} width={52} height={8} rx={4} fill="#475569" />
          </motion.g>
          <T x={0} y={48} tengah ukuran={9.5} warna="#94a3b8">garbage collector</T>
        </g>
      )}
      <AnimatePresence>
        {s.objek.map((o) => <Objek key={o.id} x={o.x} y={o.y} nilai={o.nilai} tipe={o.tipe} mati={o.mati} sorot={o.sorot} />)}
      </AnimatePresence>
      {s.label.map((l) => {
        const o = pos.get(l.ke);
        return <Label key={l.nama} x={l.x} y={l.y} nama={l.konstan ? `${l.nama} 🔒` : l.nama} ke={o ? { x: o.x, y: o.y } : undefined} warna={l.konstan ? '#f59e0b' : undefined} />;
      })}

      {s.template && (
        <g transform="translate(40 92)">
          <rect x={-10} y={-26} width={500} height={60} rx={18} fill="#0f172a" stroke="#34d399" strokeOpacity={0.5} />
          <T x={0} y={-32} ukuran={10} warna="#34d399">f-string = template dengan lubang {'{ }'}</T>
          {(() => {
            let x = 0;
            return s.template.map((b, k) => {
              const teks = 'teks' in b ? b.teks : b.isi ?? `{${b.ekspr}}`;
              const w = teks.length * 9.6 + ('teks' in b ? 0 : 14);
              const el = (
                <g key={k} transform={`translate(${x} 0)`}>
                  {'teks' in b ? <text y={10} fontSize={16} fontFamily={MONO} fontWeight={700} fill="#a7f3d0">{b.teks}</text> : (
                    <motion.g key={teks} initial={b.isi ? { scale: 1.8, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 15 }}>
                      <rect y={-12} width={w} height={30} rx={9} fill={b.isi ? warnaTipe(b.tipe ?? 'str') : '#1e293b'} stroke={b.isi ? 'none' : '#fbbf24'} strokeDasharray={b.isi ? undefined : '4 3'} />
                      <text x={w / 2} y={9} textAnchor="middle" fontSize={15} fontFamily={MONO} fontWeight={900} fill={b.isi ? '#15102a' : '#fbbf24'}>{teks}</text>
                    </motion.g>
                  )}
                </g>
              );
              x += w + 2;
              return el;
            });
          })()}
        </g>
      )}

      {s.mesin && (
        <g transform="translate(600 120)">
          <rect x={-70} y={-40} width={140} height={90} rx={22} fill="#0e7490" />
          <rect x={-70} y={-40} width={140} height={26} rx={22} fill="#22d3ee" opacity={0.35} />
          <Gir x={-28} y={10} r={13} warna="#67e8f9" laju={1.4} />
          <Gir x={26} y={10} r={13} warna="#a5f3fc" laju={1.4} balik />
          <text textAnchor="middle" y={-22} fontSize={13} fontWeight={900} fill="#ecfeff" fontFamily={MONO}>{s.mesin.fungsi}()</text>
          <g transform="translate(-140 10)"><Pil teks={s.mesin.masuk} tipe={s.mesin.tipeMasuk} /></g>
          {s.mesin.keluar && <g transform="translate(0 10)"><motion.g key={s.mesin.keluar} initial={{ x: 0, opacity: 0 }} animate={{ x: 130, opacity: 1 }} transition={{ duration: 0.9, ease: 'easeOut' }}><Pil teks={s.mesin.keluar} tipe={s.mesin.tipeKeluar} /></motion.g></g>}
          {s.mesin.gagal && <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}>
            <rect x={-80} y={60} width={160} height={32} rx={10} fill="#7f1d1d" stroke="#f87171" />
            <text textAnchor="middle" y={81} fontSize={11.5} fontWeight={900} fill="#fecaca" fontFamily={MONO}>ValueError ✕</text>
          </motion.g>}
        </g>
      )}

      <foreignObject x={560} y={280} width={225} height={150}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

function Pil({ teks, tipe }: { teks: string; tipe: string }) {
  const w = Math.max(46, teks.length * 9 + 22);
  return (
    <g transform={`translate(${-w / 2} -16)`}>
      <rect width={w} height={32} rx={16} fill={warnaTipe(tipe)} />
      <text x={w / 2} y={21} textAnchor="middle" fontSize={13} fontWeight={900} fill="#15102a" fontFamily={MONO}>{teks}</text>
      <text x={w / 2} y={46} textAnchor="middle" fontSize={9} fontWeight={800} fill={warnaTipe(tipe)} fontFamily={MONO}>{tipe}</text>
    </g>
  );
}

function skAssign(): Skenario<S> {
  const nama: O = { id: 'a', nilai: '"Sari"', tipe: 'str', x: 150, y: 300 };
  const umur: O = { id: 'b', nilai: '16', tipe: 'int', x: 290, y: 320 };
  const tinggi: O = { id: 'c', nilai: '1.58', tipe: 'float', x: 420, y: 290 };
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Sisi kanan `=` dijalankan dulu: Python membuat objek string `"Sari"` di memori.', s: { objek: [nama], label: [], out: [] } },
    { baris: [1], kata: 'Baru kemudian label `nama` ditempel ke objek itu. Variable di Python = **nama yang menunjuk objek**.', mood: 'bangga', efek: 'percik', s: { objek: [nama], label: [{ nama: 'nama', ke: 'a', x: 120, y: 80 }], out: [] } },
    { baris: [2, 3], kata: 'Setiap objek membawa **type**-nya sendiri: `16` adalah `int`, `1.58` adalah `float`. Labelnya tidak punya type.', mood: 'mikir', s: { objek: [nama, umur, tinggi], label: [{ nama: 'nama', ke: 'a', x: 120, y: 80 }, { nama: 'umur', ke: 'b', x: 280, y: 80 }, { nama: 'tinggi', ke: 'c', x: 430, y: 80 }], out: [] } },
    { baris: [4], kata: '`print(nama, umur)` mengikuti tali label ke objeknya lalu mencetak nilainya.', efek: 'percik', s: { objek: [{ ...nama, sorot: true }, { ...umur, sorot: true }, tinggi], label: [{ nama: 'nama', ke: 'a', x: 120, y: 80 }, { nama: 'umur', ke: 'b', x: 280, y: 80 }, { nama: 'tinggi', ke: 'c', x: 430, y: 80 }], out: ['Sari 16'] } },
    { baris: [5], kata: '`kakak = nama` **tidak menyalin** string: label kedua ditempel ke objek yang sama.', mood: 'kaget', s: { objek: [{ ...nama, sorot: true }, umur, tinggi], label: [{ nama: 'nama', ke: 'a', x: 90, y: 80 }, { nama: 'umur', ke: 'b', x: 280, y: 80 }, { nama: 'tinggi', ke: 'c', x: 430, y: 80 }, { nama: 'kakak', ke: 'a', x: 190, y: 150 }], out: ['Sari 16'] } },
  ];
  return { id: 'variable', nama: 'variable = label', kode: `nama = "Sari"
umur = 16
tinggi = 1.58
print(nama, umur)
kakak = nama`, langkah: L };
}

function skFstring(): Skenario<S> {
  const o: O[] = [{ id: 'n', nilai: '"Bima"', tipe: 'str', x: 150, y: 310 }, { id: 'h', nilai: '12500', tipe: 'int', x: 300, y: 310 }];
  const lb: L[] = [{ nama: 'nama', ke: 'n', x: 140, y: 200 }, { nama: 'harga', ke: 'h', x: 300, y: 200 }];
  const tpl = (a?: string, b?: string): Lubang[] => [{ teks: 'f"' }, { ekspr: 'nama', isi: a, tipe: 'str' }, { teks: ' bayar Rp' }, { ekspr: 'harga:,', isi: b, tipe: 'int' }, { teks: '"' }];
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: 'Dua objek: nama dan harga.', s: { objek: o, label: lb, out: [] } },
    { baris: [3], kata: 'Huruf `f` di depan kutip membuat **f-string**: teks dengan lubang `{ }` yang akan diisi.', mood: 'mikir', s: { objek: o, label: lb, out: [], template: tpl() } },
    { baris: [3], kata: 'Lubang pertama: ekspresi `nama` dihitung → `Bima`.', efek: 'percik', s: { objek: [{ ...o[0]!, sorot: true }, o[1]!], label: lb, out: [], template: tpl('Bima') } },
    { baris: [3], kata: 'Lubang kedua punya *format spec* `:,` → angka diberi pemisah ribuan: `12,500`.', mood: 'kaget', efek: 'percik', s: { objek: [o[0]!, { ...o[1]!, sorot: true }], label: lb, out: [], template: tpl('Bima', '12,500') } },
    { baris: [4], kata: 'Hasilnya satu string utuh. Di dalam `{ }` boleh ekspresi apa saja, misalnya `{harga * 2}` atau `{nilai:.2f}` untuk 2 desimal.', mood: 'bangga', efek: 'sukses', s: { objek: o, label: lb, out: ['Bima bayar Rp12,500'], template: tpl('Bima', '12,500') } },
  ];
  return { id: 'fstring', nama: 'f-string', kode: `nama = "Bima"
harga = 12500
pesan = f"{nama} bayar Rp{harga:,}"
print(pesan)`, langkah: L };
}

function skUbah(): Skenario<S> {
  const s5: O = { id: 'x5', nilai: '5', tipe: 'int', x: 160, y: 300 };
  const s8: O = { id: 'x8', nilai: '8', tipe: 'int', x: 320, y: 300 };
  const s16: O = { id: 'x16', nilai: '16', tipe: 'int', x: 440, y: 300 };
  const L: Langkah<S>[] = [
    { baris: [1], kata: '`skor = 5`: label `skor` menunjuk objek 5.', s: { objek: [s5], label: [{ nama: 'skor', ke: 'x5', x: 160, y: 90 }], out: [] } },
    { baris: [2], kata: '`skor = skor + 3`: sisi kanan dihitung dulu dari nilai lama → objek **baru** 8.', mood: 'mikir', s: { objek: [{ ...s5, sorot: true }, s8], label: [{ nama: 'skor', ke: 'x5', x: 160, y: 90 }], out: [] } },
    { baris: [2], kata: 'Label `skor` **dipindah** ke 8. Objek 5 tidak berubah (int tidak bisa diubah), hanya ditinggalkan.', mood: 'kaget', efek: 'percik', s: { objek: [{ ...s5, mati: true }, s8], label: [{ nama: 'skor', ke: 'x8', x: 280, y: 90 }], out: [], sampah: true } },
    { baris: [3], kata: '`skor *= 2` adalah singkatan `skor = skor * 2`. Sama: objek baru 16, label pindah.', efek: 'percik', s: { objek: [s8, s16], label: [{ nama: 'skor', ke: 'x16', x: 420, y: 90 }], out: [], sampah: true } },
    { baris: [4], kata: 'Objek yang tidak lagi ditunjuk label mana pun dibersihkan otomatis oleh **garbage collector**.', mood: 'bangga', efek: 'sukses', s: { objek: [s16], label: [{ nama: 'skor', ke: 'x16', x: 420, y: 90 }], out: ['16'], sampah: true } },
  ];
  return { id: 'ubah', nama: 'mengubah variable', kode: `skor = 5
skor = skor + 3
skor *= 2
print(skor)`, langkah: L };
}

function skTipe(): Skenario<S> {
  const teks: O = { id: 't', nilai: '"42"', tipe: 'str', x: 150, y: 300 };
  const angka: O = { id: 'a', nilai: '42', tipe: 'int', x: 300, y: 300 };
  const pi: O = { id: 'p', nilai: '3.14', tipe: 'float', x: 440, y: 300 };
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Input dari pengguna selalu string. `"42"` terlihat seperti angka, tetapi type-nya `str`: `"42" + 1` akan error.', mood: 'mikir', s: { objek: [teks], label: [{ nama: 'masukan', ke: 't', x: 140, y: 90 }], out: [] } },
    { baris: [2], kata: '`int()` adalah mesin konversi: masuk string, keluar **objek int baru**.', efek: 'percik', s: { objek: [teks], label: [{ nama: 'masukan', ke: 't', x: 140, y: 90 }], out: [], mesin: { masuk: '"42"', keluar: '42', tipeMasuk: 'str', tipeKeluar: 'int', fungsi: 'int' } } },
    { baris: [2, 3], kata: 'Sekarang bisa dihitung. `type(angka)` memastikan type-nya.', mood: 'bangga', s: { objek: [teks, angka], label: [{ nama: 'masukan', ke: 't', x: 140, y: 90 }, { nama: 'angka', ke: 'a', x: 300, y: 90 }], out: ["<class 'int'>"] } },
    { baris: [4], kata: '`int("abc")` tidak bisa: mesin menolak dengan `ValueError`.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { objek: [teks, angka], label: [{ nama: 'masukan', ke: 't', x: 140, y: 90 }, { nama: 'angka', ke: 'a', x: 300, y: 90 }], out: ["<class 'int'>"], mesin: { masuk: '"abc"', tipeMasuk: 'str', tipeKeluar: 'int', fungsi: 'int', gagal: true } } },
    { baris: [6], kata: '**Constant** ditulis HURUF_BESAR. Python tidak menguncinya, tetapi itu janji antar-programmer: nilai ini tidak diubah.', mood: 'jelas', s: { objek: [teks, angka, pi], label: [{ nama: 'masukan', ke: 't', x: 140, y: 90 }, { nama: 'angka', ke: 'a', x: 300, y: 90 }, { nama: 'PI', ke: 'p', x: 450, y: 90, konstan: true }], out: ["<class 'int'>"] } },
    { baris: [7], kata: '`str()` dan `float()` bekerja sama: `float("2.5")` → 2.5, `str(7)` → `"7"`.', mood: 'bangga', efek: 'sukses', s: { objek: [teks, angka, pi], label: [{ nama: 'masukan', ke: 't', x: 140, y: 90 }, { nama: 'angka', ke: 'a', x: 300, y: 90 }, { nama: 'PI', ke: 'p', x: 450, y: 90, konstan: true }], out: ["<class 'int'>", '45.14'], mesin: { masuk: '42', keluar: '45.14', tipeMasuk: 'int', tipeKeluar: 'float', fungsi: 'float' } } },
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
  return <PanggungLangkah<S> py judul="Nama, label, dan objek" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
