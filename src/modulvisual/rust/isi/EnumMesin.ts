import type { Langkah, Skenario } from '../../Panggung';

export type Lampu = 'Merah' | 'Kuning' | 'Hijau';
export type S =
  | { jenis: 'struct'; instance: { nama: string; panjang: number; muatan: number } | null; sorot?: 'nama' | 'panjang' | 'muatan'; method?: string; mode?: 'baca' | 'tulis'; keluar: string[] }
  | { jenis: 'enum'; lampu: Lampu; lengan?: number; transisi?: string; keluar: string[] };

export const URUT: Lampu[] = ['Merah', 'Kuning', 'Hijau'];
export const LENGAN = ['Lampu::Merah => Lampu::Hijau', 'Lampu::Hijau => Lampu::Kuning', 'Lampu::Kuning => Lampu::Merah'];

const SK_STRUCT: Skenario<S> = {
  id: 'struct', nama: 'struct, impl & method',
  kode: `struct Kapal { nama: String, panjang: u32, muatan: u32 }

impl Kapal {
    fn new(nama: &str, panjang: u32) -> Self {
        Self { nama: nama.to_string(), panjang, muatan: 0 }
    }
    fn muat(&mut self, ton: u32) { self.muatan += ton; }
    fn info(&self) -> String { format!("{} {}m {}t", self.nama, self.panjang, self.muatan) }
}

let mut kapal = Kapal::new("Sinar", 40);
kapal.muat(12);
println!("{}", kapal.info());`,
  langkah: [
    { baris: [1], kata: '`struct` adalah **cetak biru**: daftar field dan type-nya. Belum ada kapal sungguhan di memori.', s: { jenis: 'struct', instance: null, keluar: [] } },
    { baris: [4, 5, 11], kata: '`Kapal::new` adalah *associated function* (tanpa `self`) yang mengisi semua field dan mengembalikan `Self`. Instance pertama lahir!', mood: 'bangga', efek: 'percik', s: { jenis: 'struct', instance: { nama: 'Sinar', panjang: 40, muatan: 0 }, keluar: [] } },
    { baris: [7, 12], kata: '`kapal.muat(12)` memanggil method dengan `&mut self`: method **meminjam untuk menulis**, jadi field `muatan` boleh diubah. Karena itu `kapal` harus `let mut`.', mood: 'jelas', s: { jenis: 'struct', instance: { nama: 'Sinar', panjang: 40, muatan: 12 }, sorot: 'muatan', mode: 'tulis', method: 'muat(&mut self, 12) → muatan += 12', keluar: [] } },
    { baris: [8, 13], kata: '`info(&self)` hanya **meminjam untuk membaca**: membentuk teks dari field tanpa mengubah apa pun.', mood: 'senang', efek: 'sukses', s: { jenis: 'struct', instance: { nama: 'Sinar', panjang: 40, muatan: 12 }, sorot: 'nama', mode: 'baca', method: 'info(&self) → "Sinar 40m 12t"', keluar: ['Sinar 40m 12t'] } },
    { baris: [7, 8], kata: 'Pilih penerima method sesuai kebutuhan: `&self` membaca, `&mut self` mengubah, `self` mengambil alih (instance dipakai habis).', mood: 'jelas', s: { jenis: 'struct', instance: { nama: 'Sinar', panjang: 40, muatan: 12 }, keluar: ['Sinar 40m 12t'] } },
  ],
};

function skEnum(): Skenario<S> {
  const L: Langkah<S>[] = [{ baris: [1], kata: '`enum Lampu` punya tepat tiga **variant**. Nilai bertype `Lampu` selalu salah satunya, tidak mungkin "setengah merah".', s: { jenis: 'enum', lampu: 'Merah', keluar: [] } }];
  let l: Lampu = 'Merah';
  for (let k = 0; k < 4; k++) {
    const i = l === 'Merah' ? 0 : l === 'Hijau' ? 1 : 2;
    const baru: Lampu = l === 'Merah' ? 'Hijau' : l === 'Hijau' ? 'Kuning' : 'Merah';
    L.push({ baris: [5], kata: `\`berikut()\`: \`match self\` mencocokkan \`Lampu::${l}\` dengan lengan ke-${i + 1}.`, mood: 'mikir', s: { jenis: 'enum', lampu: l, lengan: i, keluar: [] } });
    L.push({ baris: [6 + i], kata: baru === 'Hijau' ? 'Lampu berubah menjadi `Hijau`, mobil boleh jalan! Inilah **state machine**: state berikutnya ditentukan oleh `match` atas state sekarang.' : `State berubah menjadi \`${baru}\`.`, mood: baru === 'Hijau' ? 'bangga' : 'senang', efek: baru === 'Hijau' ? 'sukses' : 'percik', s: { jenis: 'enum', lampu: baru, lengan: i, transisi: `${l} → ${baru}`, keluar: [] } });
    l = baru;
  }
  L.push({ baris: [5], kata: 'Bila kelak ditambah variant `Rusak`, compiler langsung menunjuk semua `match` yang belum menanganinya (*non-exhaustive*). State yang terlupa tidak bisa lolos.', mood: 'jelas', s: { jenis: 'enum', lampu: l, keluar: [] } });
  return { id: 'enum', nama: 'enum + match', kode: `enum Lampu { Merah, Kuning, Hijau }

impl Lampu {
    fn berikut(self) -> Lampu {
        match self {
            Lampu::Merah => Lampu::Hijau,
            Lampu::Hijau => Lampu::Kuning,
            Lampu::Kuning => Lampu::Merah,
        }
    }
}`, langkah: L };
}

export const DAFTAR = [SK_STRUCT, skEnum()];
