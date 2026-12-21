/** Visual: concurrency — thread sebagai jalur kerja paralel (spawn/join), channel sebagai pipa pesan mpsc,
 * dan Arc<Mutex<T>> sebagai brankas bersama dengan satu kunci yang bergiliran. */
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { TerminalMini } from './bersama';

const WARNA = ['#f472b6', '#38bdf8', '#a3e635'];
type Jalur = { nama: string; progres: number; status: 'tidur' | 'kerja' | 'tunggu' | 'selesai' | 'kunci'; catatan?: string };
type S = { jalur: Jalur[]; pipa?: { isi: string[]; dari?: number }; brankas?: { nilai: number; pemegang?: number; arc: number }; keluar: string[] };

function Gambar({ s }: { s: S }) {
  const yJ = (i: number) => 60 + i * 78;
  const W = s.pipa || s.brankas ? 300 : 400;
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <defs>
        <pattern id="garis-kerja" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="7" height="16" fill="#ffffff" opacity="0.22" />
          <animateTransform attributeName="patternTransform" type="translate" from="0 0" to="16 0" dur="0.6s" repeatCount="indefinite" additive="sum" />
        </pattern>
      </defs>
      <text x={24} y={34} fill="#94a3b8" fontSize={11} fontWeight={800}>WAKTU →</text>
      {s.jalur.map((j, i) => {
        const w = i === 0 ? 'var(--a-300)' : WARNA[(i - 1) % 3]!;
        return (
          <g key={j.nama}>
            <text x={24} y={yJ(i) + 30} fill={w} fontSize={13} fontWeight={900} fontFamily="ui-monospace,monospace">{j.nama}</text>
            <rect x={120} y={yJ(i) + 10} width={W} height={30} rx={15} fill="#ffffff0a" stroke="#ffffff1a" />
            <motion.rect x={120} y={yJ(i) + 10} height={30} rx={15} fill={w} fillOpacity={j.status === 'tunggu' ? 0.25 : 0.55} initial={false} animate={{ width: W * j.progres }} transition={{ duration: 0.9, ease: 'easeInOut' }} />
            {(j.status === 'kerja' || j.status === 'kunci') && <motion.rect x={120} y={yJ(i) + 10} height={30} rx={15} fill="url(#garis-kerja)" initial={false} animate={{ width: W * j.progres }} transition={{ duration: 0.9, ease: 'easeInOut' }} />}
            <motion.g initial={false} animate={{ x: 120 + W * Math.max(j.progres, 0.04), y: yJ(i) + 25 }} transition={{ duration: 0.9, ease: 'easeInOut' }}>
              <motion.g animate={j.status === 'kerja' || j.status === 'kunci' ? { y: [0, -5, 0], rotate: [0, -8, 0] } : { y: 0 }} transition={{ duration: 0.45, repeat: Infinity }}>
                <circle r={14} fill={w} stroke="#0d1020" strokeWidth={3} />
                <circle cx={-4} cy={-2} r={2.2} fill="#0d1020" /><circle cx={4} cy={-2} r={2.2} fill="#0d1020" />
                <path d={j.status === 'tunggu' ? 'M-4 6 h8' : 'M-4 5 Q0 9 4 5'} stroke="#0d1020" strokeWidth={1.8} fill="none" strokeLinecap="round" />
                {j.status === 'selesai' && <text x={12} y={-10} fontSize={12}>✨</text>}
                {j.status === 'tunggu' && <text x={10} y={-10} fontSize={11}>💤</text>}
              </motion.g>
            </motion.g>
            <text x={130 + W} y={yJ(i) + 30} fill="#cbd5e1" fontSize={11} fontFamily="ui-monospace,monospace">{j.status === 'tunggu' ? '⏳ menunggu' : j.status === 'selesai' ? '✓ selesai' : j.status === 'kunci' ? '🔒 memegang kunci' : j.status === 'tidur' ? '' : 'bekerja…'}{j.catatan ? ` ${j.catatan}` : ''}</text>
          </g>
        );
      })}
      {s.pipa && (
        <g>
          <rect x={600} y={60} width={60} height={290} rx={30} fill="#0b0e1c" stroke="#38bdf8" strokeWidth={2} />
          <text x={630} y={50} textAnchor="middle" fill="#7dd3fc" fontSize={11} fontWeight={900}>channel</text>
          <AnimatePresence>
            {s.pipa.isi.map((p, k) => (
              <motion.g key={p} initial={{ x: 560, y: yJ(s.pipa!.dari ?? 1) + 25, opacity: 0 }} animate={{ x: 630, y: 320 - k * 44, opacity: 1 }} exit={{ x: 720, y: 400, opacity: 0 }} transition={{ type: 'spring', stiffness: 75, damping: 14 }}>
                <rect x={-24} y={-16} width={48} height={32} rx={8} fill="#0e3a52" stroke="#38bdf8" />
                <text textAnchor="middle" y={5} fill="#e0f2fe" fontSize={11} fontWeight={800} fontFamily="ui-monospace,monospace">{p}</text>
              </motion.g>
            ))}
          </AnimatePresence>
          <text x={630} y={378} textAnchor="middle" fill="#7dd3fc" fontSize={11} fontFamily="ui-monospace,monospace">rx ▼</text>
        </g>
      )}
      {s.brankas && (
        <g transform="translate(600 70)">
          <rect width={170} height={170} rx={20} fill="#3b2a0c" stroke="#fbbf24" strokeWidth={3} />
          <circle cx={85} cy={70} r={34} fill="#1f1508" stroke="#fbbf24" strokeWidth={3} />
          <motion.g key={s.brankas.pemegang ?? -1} animate={{ rotate: s.brankas.pemegang !== undefined ? 90 : 0 }} style={{ originX: '85px', originY: '70px' }}><rect x={83} y={42} width={4} height={28} fill="#fbbf24" /></motion.g>
          <motion.text key={s.brankas.nilai} x={85} y={136} textAnchor="middle" fill="#fde68a" fontSize={30} fontWeight={900} fontFamily="ui-monospace,monospace" initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>{s.brankas.nilai}</motion.text>
          <text x={85} y={160} textAnchor="middle" fill="#fcd34d" fontSize={10} fontFamily="ui-monospace,monospace">Mutex&lt;i32&gt;</text>
          <text x={85} y={196} textAnchor="middle" fill="#c4b5fd" fontSize={12} fontWeight={800} fontFamily="ui-monospace,monospace">Arc strong_count = {s.brankas.arc}</text>
          {s.brankas.pemegang !== undefined && (
            <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} key={`k${s.brankas.pemegang}`}>
              <circle cx={152} cy={18} r={16} fill={WARNA[s.brankas.pemegang % 3]} />
              <text x={152} y={24} textAnchor="middle" fontSize={16}>🔑</text>
            </motion.g>
          )}
        </g>
      )}
      <foreignObject x={120} y={340} width={300} height={104}><TerminalMini baris={s.keluar.slice(-3)} /></foreignObject>
    </svg>
  );
}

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

export default function Konkurensi({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> judul="Concurrency tanpa takut: thread, channel, Mutex" skenario={[SK_THREAD, skChannel(), skMutex()]} awal={skenario} Gambar={Gambar} />;
}
