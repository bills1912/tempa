import { motion } from 'motion/react';
import { BookOpen, Code2, Gauge, Medal, PartyPopper, ShieldCheck } from 'lucide-react';
import { JudulHalaman, bertahap, muncul, Konten } from '../components/ui';
import { tx } from '../lib/bahasa';

const BAGIAN = [
  { ikon: Medal, judul: 'Mulai dari mana?', isi: 'Ikuti Tes penempatan (15 soal, ±8 menit). Tier pertama yang belum lulus 66% menjadi titik mulai, dan Beranda menampilkan tantangan berikutnya.' },
  { ikon: Code2, judul: 'Mengerjakan tantangan', isi: 'Baca Tugas dan Standar industri, tulis kode di editor, lalu tekan Jalankan tes (Ctrl/⌘ + Enter). Kode berjalan di browser dalam worker terisolasi: Python (Pyodide), R (webR), SQL (SQLite), JavaScript. Draf tersimpan otomatis.' },
  { ikon: Gauge, judul: 'Skor & Tempa Rating', isi: 'Skor = poin tier × (rasio lulus)² × petunjuk × kualitas kode × solusi. Tempa Rating ikut meluruh bila lama tidak latihan per bahasa — tanda kalau skill mulai "berkarat".' },
  { ikon: PartyPopper, judul: 'Perayaan', isi: 'Saat semua tes lulus, palu menghantam landasan dan percikan memancar. Atur gaya, intensitas, dan suara di Pengaturan → Perayaan.' },
  { ikon: ShieldCheck, judul: 'Keamanan akun', isi: 'Aktifkan verifikasi 2 langkah di Pengaturan → Akun. Pantau perangkat yang sedang masuk dan keluarkan yang tidak dikenal.' },
  { ikon: BookOpen, judul: 'Prinsip latihan', isi: 'Kerjakan tanpa AI dulu, baru bandingkan dengan solusi referensi. Tujuannya menjaga fondasi (OOP, PEP 8, kompleksitas, numerik, protokol) tetap tajam walau sehari-hari vibe coding.' },
];

export function Panduan() {
  return (
    <div>
      <JudulHalaman judul={tx("Panduan")} sub={tx("Cara memakai Tempa dalam 6 poin.")} />
      <motion.div variants={bertahap(0.06)} initial="hidden" animate="show" className="grid gap-4 md:grid-cols-2">
        {BAGIAN.map((b) => (
          <motion.div key={b.judul} variants={muncul} whileHover={{ y: -3 }} className="kartu flex gap-4 p-5">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-aksen-50 text-aksen-600"><b.ikon className="size-5" /></span>
            <div><h3 className="font-extrabold text-stone-900"><Konten teks={b.judul} /></h3><p className="mt-1 text-sm text-stone-600">{b.isi}</p></div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
