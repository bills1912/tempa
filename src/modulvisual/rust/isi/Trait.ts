import type { Langkah, Skenario } from '../../Panggung';

export type Bentuk = 'Lingkaran' | 'Persegi' | 'Segitiga';

export const LUAS: Record<Bentuk, string> = { Lingkaran: '12.57', Persegi: '9.00', Segitiga: '6.00' };
export const RUMUS: Record<Bentuk, string> = { Lingkaran: 'PI * r * r', Persegi: 's * s', Segitiga: '0.5 * a * t' };

export type S = { mode: 'generic' | 'dyn'; salinan: Bentuk[]; aktif?: Bentuk; tahap?: 'cek' | 'cap' | 'panggil' | 'vtable'; keluar: string[]; total?: string };

export const URUT: Bentuk[] = ['Lingkaran', 'Persegi', 'Segitiga'];

function skGeneric(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '`trait Bentuk` adalah **kontrak**: setiap type yang ingin disebut Bentuk wajib punya `fn luas(&self) -> f64`. Tiga type sudah menandatanganinya lewat `impl`.', s: { mode: 'generic', salinan: [], keluar: [] } },
    { baris: [4], kata: '`fn cetak<T: Bentuk>(b: &T)` menerima **type apa pun** asalkan memenuhi kontrak. `T: Bentuk` disebut *trait bound*.', mood: 'jelas', s: { mode: 'generic', salinan: [], keluar: [] } },
  ];
  const panggil: Bentuk[] = ['Lingkaran', 'Persegi'];
  const sal: Bentuk[] = [];
  for (const b of panggil) {
    sal.push(b);
    L.push({ baris: [9 + panggil.indexOf(b)], kata: `Saat compile, pemanggilan \`cetak(&${b.toLowerCase()})\` membuat compiler **mencetak salinan khusus** \`cetak::<${b}>\`. Proses ini disebut *monomorphization*.`, mood: 'kaget', efek: 'percik', s: { mode: 'generic', salinan: [...sal], aktif: b, tahap: 'cap', keluar: [] } });
    L.push({ baris: [5], kata: `Saat program berjalan, salinan itu memanggil \`${b}::luas\` **langsung** (static dispatch): secepat function biasa.`, mood: 'senang', s: { mode: 'generic', salinan: [...sal], aktif: b, tahap: 'panggil', keluar: panggil.slice(0, sal.length).map((x) => `luas = ${LUAS[x]}`) } });
  }
  L.push({ baris: [4], kata: 'Konsekuensinya: kode tercepat, tetapi biner sedikit lebih besar (satu salinan per type), dan satu `Vec<T>` hanya bisa berisi **satu** type yang sama.', mood: 'bangga', efek: 'sukses', s: { mode: 'generic', salinan: [...sal], keluar: panggil.map((x) => `luas = ${LUAS[x]}`) } });
  return { id: 'generic', nama: 'generic & trait bound', kode: `trait Bentuk { fn luas(&self) -> f64; }
impl Bentuk for Lingkaran { fn luas(&self) -> f64 { PI * self.r * self.r } }

fn cetak<T: Bentuk>(b: &T) {
    println!("luas = {:.2}", b.luas());
}

fn main() {
    cetak(&Lingkaran { r: 2.0 });
    cetak(&Persegi { s: 3.0 });
}`, langkah: L };
}

function skDyn(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2, 3, 4, 5], kata: 'Ingin menyimpan bentuk **berbeda-beda** di satu Vec? Bungkus masing-masing dalam `Box<dyn Bentuk>`. Setiap elemen menjadi *fat pointer*: alamat data + alamat **vtable**.', s: { mode: 'dyn', salinan: [], keluar: [] } },
  ];
  let total = 0;
  const kel: string[] = [];
  for (const b of URUT) {
    L.push({ baris: [7, 8], kata: `Iterasi: element \`${b}\`. Compiler tidak tahu type aslinya saat compile, jadi \`b.luas()\` dicari lewat vtable.`, mood: 'mikir', s: { mode: 'dyn', salinan: [], aktif: b, keluar: [...kel] } });
    total += Number(LUAS[b]); kel.push(`${b}: ${LUAS[b]}`);
    L.push({ baris: [8], kata: `Ikuti pointer vtable → slot \`luas\` → jalankan \`${RUMUS[b]}\` = ${LUAS[b]}. Inilah *dynamic dispatch*: satu langkah lompatan ekstra saat runtime.`, mood: 'senang', efek: 'percik', s: { mode: 'dyn', salinan: [], aktif: b, tahap: 'vtable', keluar: [...kel] } });
  }
  L.push({ baris: [10], kata: `Total luas ${total.toFixed(2)}. Pilih \`dyn\` saat butuh koleksi campuran atau plugin; pilih generic saat type diketahui dan butuh kecepatan maksimum.`, mood: 'bangga', efek: 'sukses', s: { mode: 'dyn', salinan: [], keluar: [...kel, `total = ${total.toFixed(2)}`] } });
  return { id: 'dyn', nama: 'Box<dyn Trait> & vtable', kode: `let daftar: Vec<Box<dyn Bentuk>> = vec![
    Box::new(Lingkaran { r: 2.0 }),
    Box::new(Persegi { s: 3.0 }),
    Box::new(Segitiga { a: 4.0, t: 3.0 }),
];
let mut total = 0.0;
for b in &daftar {
    total += b.luas();
}
println!("total = {total:.2}");`, langkah: L };
}

export const DAFTAR = [skGeneric(), skDyn()];
