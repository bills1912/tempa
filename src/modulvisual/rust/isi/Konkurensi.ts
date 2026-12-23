import type { Langkah, Skenario } from '../../Panggung';

export type Jalur = { nama: string; progres: number; status: 'tidur' | 'kerja' | 'tunggu' | 'selesai' | 'kunci'; catatan?: string };
export type S = { jalur: Jalur[]; pipa?: { isi: string[]; dari?: number }; brankas?: { nilai: number; pemegang?: number; arc: number }; keluar: string[] };

const main = (p: number, status: Jalur['status'], catatan?: string): Jalur => ({ nama: 'main', progres: p, status, catatan });
const t = (i: number, p: number, status: Jalur['status'], catatan?: string): Jalur => ({ nama: `t${i}`, progres: p, status, catatan });

const SK_THREAD: Skenario<S> = {
  id: 'thread', nama: 'spawn & join',
  kode: `let h1 = thread::spawn(|| jumlah(1..=500));
let h2 = thread::spawn(|| jumlah(501..=1000));
let a = h1.join().unwrap();
let b = h2.join().unwrap();
println!("{}", a + b);`,
  langkah: [
    { baris: [1], kata: '`thread::spawn` membuat **jalur kerja baru** yang berjalan bersamaan dengan `main`. Closure berisi pekerjaannya.', efek: 'percik', s: { jalur: [main(0.1, 'kerja'), t(1, 0.05, 'kerja')], keluar: [] } },
    { baris: [2], kata: 'Thread kedua menjumlahkan separuh sisanya. Dua inti CPU bisa bekerja sekaligus.', s: { jalur: [main(0.2, 'kerja'), t(1, 0.35, 'kerja'), t(2, 0.1, 'kerja')], keluar: [] } },
    { baris: [3], kata: '`h1.join()` membuat `main` **menunggu** sampai `t1` selesai, lalu menerima return value-nya (`Result`, karena thread bisa panic).', mood: 'mikir', s: { jalur: [main(0.25, 'tunggu'), t(1, 1, 'selesai', '= 125250'), t(2, 0.7, 'kerja')], keluar: [] } },
    { baris: [4], kata: '`h2.join()` menunggu `t2`. Urutan thread selesai tidak pasti, tetapi `join` menjamin hasilnya sudah ada.', s: { jalur: [main(0.3, 'tunggu'), t(1, 1, 'selesai'), t(2, 1, 'selesai', '= 375250')], keluar: [] } },
    { baris: [5], kata: 'Hasil digabung: 500500. Lupa `join` = `main` bisa selesai duluan dan program berakhir sebelum thread rampung.', mood: 'bangga', efek: 'sukses', s: { jalur: [main(1, 'selesai'), t(1, 1, 'selesai'), t(2, 1, 'selesai')], keluar: ['500500'] } },
  ],
};

function skChannel(): Skenario<S> {
  const L: Langkah<S>[] = [{ baris: [1], kata: '`mpsc::channel()` membuat pipa: banyak pengirim (`tx`), satu penerima (`rx`). Data **dipindahkan** lewat pipa, bukan dibagi.', s: { jalur: [main(0.05, 'tunggu')], pipa: { isi: [] }, keluar: [] } }];
  const isi: string[] = [];
  const kirim = [[1, 'A1'], [2, 'B1'], [1, 'A2'], [2, 'B2']] as const;
  kirim.forEach(([i, p], k) => {
    isi.push(p);
    L.push({ baris: [4], kata: `\`t${i}\` memanggil \`tx.send("${p}")\`. Nilai berpindah kepemilikan ke dalam pipa.`, mood: 'senang', efek: 'percik', s: { jalur: [main(0.1 + k * 0.05, 'tunggu'), t(1, i === 1 ? 0.3 + k * 0.15 : 0.2 + k * 0.1, 'kerja'), t(2, i === 2 ? 0.3 + k * 0.15 : 0.2 + k * 0.1, 'kerja')], pipa: { isi: [...isi], dari: i }, keluar: [] } });
  });
  const keluar: string[] = [];
  while (isi.length) {
    const p = isi.shift()!; keluar.push(`terima ${p}`);
    L.push({ baris: [8], kata: `\`for pesan in rx\` mengambil pesan paling awal: ${p}.`, s: { jalur: [main(0.4 + keluar.length * 0.1, 'kerja'), t(1, 1, 'selesai'), t(2, 1, 'selesai')], pipa: { isi: [...isi] }, keluar: [...keluar] } });
  }
  L.push({ baris: [8], kata: 'Semua pengirim sudah di-drop: `rx` tahu tidak akan ada pesan lagi, loop berakhir sendiri. Aman tanpa satu pun kunci.', mood: 'bangga', efek: 'sukses', s: { jalur: [main(1, 'selesai'), t(1, 1, 'selesai'), t(2, 1, 'selesai')], pipa: { isi: [] }, keluar: [...keluar] } });
  return { id: 'channel', nama: 'channel (mpsc)', kode: `let (tx, rx) = mpsc::channel();
for id in ["A", "B"] {
    let tx = tx.clone();
    thread::spawn(move || { for n in 1..=2 { tx.send(format!("{id}{n}")).unwrap(); } });
}
drop(tx);

for pesan in rx {
    println!("terima {pesan}");
}`, langkah: L };
}

function skMutex(): Skenario<S> {
  const L: Langkah<S>[] = [{ baris: [1], kata: '`Arc<Mutex<i32>>`: **Arc** = banyak pemilik lintas thread (penghitung atomic), **Mutex** = brankas yang hanya bisa dibuka satu thread pada satu waktu.', s: { jalur: [main(0.1, 'kerja')], brankas: { nilai: 0, arc: 1 }, keluar: [] } }];
  L.push({ baris: [3, 4], kata: 'Setiap thread mendapat salinan `Arc` (bukan salinan data). strong_count menjadi 4.', mood: 'jelas', s: { jalur: [main(0.15, 'kerja'), t(1, 0.1, 'kerja'), t(2, 0.1, 'kerja'), t(3, 0.1, 'kerja')], brankas: { nilai: 0, arc: 4 }, keluar: [] } });
  let v = 0;
  for (let i = 1; i <= 3; i++) {
    v += 1;
    const jalur = [main(0.2, 'tunggu'), ...[1, 2, 3].map((k) => t(k, k < i ? 1 : k === i ? 0.6 : 0.2, k < i ? 'selesai' : k === i ? 'kunci' : 'tunggu'))];
    L.push({ baris: [5, 6], kata: `\`t${i}\` memanggil \`lock()\` dan mendapat kunci. Thread lain yang ingin masuk **menunggu**. Nilai dinaikkan menjadi ${v}.`, mood: i === 1 ? 'senang' : 'mikir', efek: 'percik', s: { jalur, brankas: { nilai: v, pemegang: i - 1, arc: 4 }, keluar: [] } });
  }
  L.push({ baris: [7], kata: 'Kunci dilepas otomatis saat guard keluar scope (tidak bisa lupa `unlock`). Hasil akhir pasti 3: tidak ada *data race*. Tanpa Mutex, kode ini **tidak lolos compile**.', mood: 'bangga', efek: 'sukses', s: { jalur: [main(1, 'selesai'), t(1, 1, 'selesai'), t(2, 1, 'selesai'), t(3, 1, 'selesai')], brankas: { nilai: 3, arc: 1 }, keluar: ['hasil = 3'] } });
  return { id: 'mutex', nama: 'Arc<Mutex<T>>', kode: `let total = Arc::new(Mutex::new(0));
let mut handle = vec![];
for _ in 0..3 {
    let total = Arc::clone(&total);
    handle.push(thread::spawn(move || {
        *total.lock().unwrap() += 1;
    })); // guard di-drop, kunci dilepas
}
for h in handle { h.join().unwrap(); }
println!("hasil = {}", total.lock().unwrap());`, langkah: L };
}

export const DAFTAR = [SK_THREAD, skChannel(), skMutex()];
