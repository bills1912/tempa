import type { Langkah, Skenario } from '../../Panggung';

export type Barang = { nilai: string; pos: 'antre' | 'gerbang' | 'mesin' | 'keluar' | 'buang'; jadi?: string };
export type Bingkai = { nama: string; st?: 'aktif' | 'meledak' | 'tangkap' | 'selesai'; jaring?: boolean };
export type Obj = { nama: string; attr: { k: string; v: string; st?: 'baru' | 'ubah' | 'tolak' }[] };
export type S = {
  sabuk?: { barang: Barang[]; syarat: string; ekspr: string; hasil: string[] };
  tumpukan?: { bingkai: Bingkai[]; bola?: number; finally?: boolean };
  ember?: { kata: { w: string; ke?: number }[]; isi: { k: string; n: number }[] };
  kelas?: { nama: string; field: string[]; objek: Obj[]; dataclass?: boolean; panggil?: { di: number; method: string; hasil: string } };
  out: string[];
};


function skKomprehensi(): Skenario<S> {
  const d = ['3', '8', '5', '12', '7', '4'];
  const genap = (v: string) => Number(v) % 2 === 0;
  const L: Langkah<S>[] = [];
  const b: Barang[] = d.map((v) => ({ nilai: v, pos: 'antre' }));
  const hasil: string[] = [];
  const snap = () => ({ barang: b.map((x) => ({ ...x })), syarat: 'x % 2 == 0', ekspr: 'x * x', hasil: [...hasil] });
  L.push({ baris: [2], kata: 'List comprehension = loop + filter + transformasi dalam satu ekspresi. Bacanya: "**x * x** untuk setiap **x** di data, **jika** x genap".', s: { sabuk: snap(), out: [] } });
  d.forEach((v, k) => {
    b[k]!.pos = 'gerbang';
    if (!genap(v)) {
      L.push({ baris: [2], kata: `${v} tiba di gerbang: ${v} % 2 == 0? Tidak → dibuang.`, mood: 'mikir', s: { sabuk: snap(), out: [] } });
      b[k]!.pos = 'buang';
      if (k === 0) L.push({ baris: [2], kata: 'Gerbang `if` menyaring **sebelum** ekspresi dihitung.', s: { sabuk: snap(), out: [] } });
    } else {
      b[k]!.pos = 'mesin'; b[k]!.jadi = String(Number(v) ** 2);
      L.push({ baris: [2], kata: `${v} lolos, mesin \`x * x\` mengubahnya jadi ${Number(v) ** 2}.`, efek: 'percik', s: { sabuk: snap(), out: [] } });
      b[k]!.pos = 'keluar'; hasil.push(String(Number(v) ** 2));
    }
  });
  L.push({ baris: [3], kata: 'Hasilnya list baru `[64, 144, 16]`. Bentuk yang sama berlaku untuk dict (`{k: v for ...}`) dan set (`{x for ...}`). Bila mulai panjang dan bersarang, kembali ke loop biasa agar mudah dibaca.', mood: 'bangga', efek: 'sukses', s: { sabuk: snap(), out: ['[64, 144, 16]'] } });
  return { id: 'comprehension', nama: 'comprehension', kode: `data = [3, 8, 5, 12, 7, 4]
kuadrat = [x * x for x in data if x % 2 == 0]
print(kuadrat)`, langkah: L };
}

function skError(): Skenario<S> {
  const B = (st: (Bingkai['st'])[], jaring = true): Bingkai[] => [{ nama: 'main()', st: st[0], jaring }, { nama: 'muat_data(path)', st: st[1] }, { nama: 'baca_angka("12a")', st: st[2] }];
  const L: Langkah<S>[] = [
    { baris: [9], kata: 'Setiap pemanggilan function menumpuk satu bingkai di **call stack**. `main` memanggil `muat_data`, yang memanggil `baca_angka`.', s: { tumpukan: { bingkai: B([undefined, undefined, 'aktif']) }, out: [] } },
    { baris: [2], kata: '`int("12a")` gagal: Python **melempar** `ValueError`, bola berduri muncul di bingkai paling atas.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { tumpukan: { bingkai: B([undefined, undefined, 'meledak']), bola: 2 }, out: [] } },
    { baris: [5], kata: '`baca_angka` tidak menangkapnya, jadi bingkainya ditinggal dan bola **jatuh** ke pemanggilnya.', mood: 'kaget', s: { tumpukan: { bingkai: B(['aktif', 'meledak', 'selesai']), bola: 1 }, out: [] } },
    { baris: [8, 10, 11], kata: '`muat_data` juga tidak menangkap. Bola terus jatuh sampai `main`, yang dipasangi **jaring** `try/except ValueError`.', efek: 'percik', s: { tumpukan: { bingkai: B(['tangkap', 'selesai', 'selesai']), bola: 0 }, out: ['data rusak: 12a'] } },
    { baris: [12, 13], kata: 'Blok `finally` selalu jalan, error atau tidak: tempat menutup file atau koneksi. Tangkap error yang **spesifik**; `except:` kosong menyembunyikan bug.', mood: 'bangga', efek: 'sukses', s: { tumpukan: { bingkai: B(['tangkap', 'selesai', 'selesai']), finally: true }, out: ['data rusak: 12a', 'selesai'] } },
  ];
  return { id: 'error', nama: 'error & try/except', kode: `def baca_angka(teks):
    return int(teks)

def muat_data(path):
    return baca_angka("12a")

def main():
    try:
        muat_data("data.txt")
    except ValueError:
        print("data rusak: 12a")
    finally:
        print("selesai")`, langkah: L };
}

function skTeks(): Skenario<S> {
  const kata = ['kopi', 'teh', 'kopi', 'susu', 'teh', 'kopi'];
  const k2i: Record<string, number> = { kopi: 0, teh: 1, susu: 2 };
  const L: Langkah<S>[] = [{ baris: [1, 2], kata: '`.lower().split()` memecah teks menjadi list kata.', s: { ember: { kata: kata.map((w) => ({ w })), isi: [{ k: 'kopi', n: 0 }, { k: 'teh', n: 0 }, { k: 'susu', n: 0 }] }, out: [] } }];
  const n = [0, 0, 0];
  kata.forEach((w, k) => {
    n[k2i[w]!]!++;
    if (k === 0 || k === 2 || k === 5) L.push({ baris: [4, 5], kata: k === 0 ? '`hitung[w] = hitung.get(w, 0) + 1`: setiap kata masuk ember-nya, ember bertambah satu.' : `"${w}" masuk lagi → ${n[k2i[w]!]}.`, efek: 'percik', s: { ember: { kata: kata.map((x, j) => ({ w: x, ke: j <= k ? k2i[x] : undefined })), isi: [{ k: 'kopi', n: n[0]! }, { k: 'teh', n: n[1]! }, { k: 'susu', n: n[2]! }] }, out: [] } });
  });
  L.push({ baris: [6], kata: '`sorted(..., key=..., reverse=True)` mengurutkan dari yang terbanyak. `collections.Counter` melakukan semua ini dalam satu baris: `Counter(kata).most_common()`.', mood: 'bangga', efek: 'sukses', s: { ember: { kata: kata.map((x) => ({ w: x, ke: k2i[x] })), isi: [{ k: 'kopi', n: 3 }, { k: 'teh', n: 2 }, { k: 'susu', n: 1 }] }, out: ["[('kopi', 3), ('teh', 2), ('susu', 1)]"] } });
  return { id: 'teks', nama: 'olah teks', kode: `teks = "Kopi teh kopi susu teh kopi"
kata = teks.lower().split()
hitung = {}
for w in kata:
    hitung[w] = hitung.get(w, 0) + 1
print(sorted(hitung.items(), key=lambda p: p[1], reverse=True))`, langkah: L };
}

function skKelas(): Skenario<S> {
  const f = ['nama: str', 'saldo: int = 0'];
  const L: Langkah<S>[] = [
    { baris: [1, 2, 3, 4, 5], kata: 'class = **cetak biru**. `@dataclass` membuat `__init__` dan `__repr__` otomatis dari daftar field.', s: { kelas: { nama: 'Rekening', field: f, objek: [], dataclass: true }, out: [] } },
    { baris: [12], kata: 'Memanggil `Rekening("Ani", 50)` mencetak **objek** baru dari cetak biru: punya atribut sendiri.', efek: 'percik', s: { kelas: { nama: 'Rekening', field: f, objek: [{ nama: 'a', attr: [{ k: 'nama', v: '"Ani"' }, { k: 'saldo', v: '50' }] }], dataclass: true }, out: [] } },
    { baris: [13], kata: 'Objek kedua dari cetak biru yang sama, datanya terpisah. `saldo` memakai default 0.', s: { kelas: { nama: 'Rekening', field: f, objek: [{ nama: 'a', attr: [{ k: 'nama', v: '"Ani"' }, { k: 'saldo', v: '50' }] }, { nama: 'b', attr: [{ k: 'nama', v: '"Budi"' }, { k: 'saldo', v: '0' }] }], dataclass: true }, out: [] } },
    { baris: [7, 8, 14], kata: '**Method** adalah function milik class. `self` adalah objek yang dipanggil: `a.setor(25)` mengubah saldo `a` saja.', efek: 'percik', s: { kelas: { nama: 'Rekening', field: f, objek: [{ nama: 'a', attr: [{ k: 'nama', v: '"Ani"' }, { k: 'saldo', v: '75', st: 'ubah' }] }, { nama: 'b', attr: [{ k: 'nama', v: '"Budi"' }, { k: 'saldo', v: '0' }] }], dataclass: true, panggil: { di: 0, method: 'setor(25)', hasil: 'saldo 75' } }, out: [] } },
    { baris: [9, 10, 15], kata: '`@property` membuat method dibaca seperti atribut (`a.kaya`, tanpa kurung). Cocok untuk nilai turunan atau validasi.', mood: 'mikir', s: { kelas: { nama: 'Rekening', field: f, objek: [{ nama: 'a', attr: [{ k: 'nama', v: '"Ani"' }, { k: 'saldo', v: '75' }] }, { nama: 'b', attr: [{ k: 'nama', v: '"Budi"' }, { k: 'saldo', v: '0' }] }], dataclass: true, panggil: { di: 0, method: 'kaya', hasil: 'False' } }, out: ['False'] } },
    { baris: [16], kata: '`print(b)` memakai `__repr__` buatan dataclass: rapi tanpa kita tulis sendiri.', mood: 'bangga', efek: 'sukses', s: { kelas: { nama: 'Rekening', field: f, objek: [{ nama: 'a', attr: [{ k: 'nama', v: '"Ani"' }, { k: 'saldo', v: '75' }] }, { nama: 'b', attr: [{ k: 'nama', v: '"Budi"' }, { k: 'saldo', v: '0' }] }], dataclass: true }, out: ['False', "Rekening(nama='Budi', saldo=0)"] } },
  ];
  return { id: 'class', nama: 'class & dataclass', kode: `from dataclasses import dataclass

@dataclass
class Rekening:
    nama: str
    saldo: int = 0

    def setor(self, jumlah):
        self.saldo += jumlah

    @property
    def kaya(self):
        return self.saldo > 1000

a = Rekening("Ani", 50)
b = Rekening("Budi")
a.setor(25)
print(a.kaya)
print(b)`, langkah: L.map((l, k) => ({ ...l, baris: [[3, 4, 5, 6], [15], [16], [8, 9, 17], [11, 12, 13, 18], [19]][k] })) };
}

export const DAFTAR = [skKomprehensi(), skError(), skTeks(), skKelas()];
