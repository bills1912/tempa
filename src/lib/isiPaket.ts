/** Isi tiap varian: [judul, penjelasan]. Harus sejalan dengan butuhSoal, butuhPelajaran, dan butuhVisualizer di shared/paket.ts. */
import { pilih } from './bahasa';
import type { Varian } from '../../shared/paket.ts';

export const isiVarian = (v: Varian): [string, string][] => v === 'reguler' ? [
  [pilih('Semua modul Python dan Rust', 'Every Python and Rust module'), pilih('Dari Pemula sampai Industri: dasar, NumPy, pandas, scikit-learn, dan PyTorch.', 'Beginner to Industry: basics, NumPy, pandas, scikit-learn, and PyTorch.')],
  [pilih('Tantangan Tier 1 sampai 3', 'Tier 1 to 3 challenges'), pilih('Tulis kodenya sendiri, lalu diuji langsung di browser.', 'Write the code yourself and have it tested right in the browser.')],
  [pilih('Semua bab cerita', 'Every story chapter'), pilih('Belajar lewat kasus yang bersambung.', 'Learn through cases that build on each other.')],
  [pilih('Visualizer RF-DETR dan YOLO26', 'RF-DETR and YOLO26 visualizers'), pilih('Lihat citra mengalir melewati setiap layer sampai menjadi kotak deteksi.', 'Watch an image pass through every layer until it becomes detection boxes.')],
  [pilih('Sertifikat tiap modul', 'A certificate per module'), pilih('Kodenya bisa diperiksa siapa pun.', 'Anyone can check its code.')],
] : [
  [pilih('Semua isi Reguler', 'Everything in Regular'), pilih('Modul, cerita, tantangan, visualizer, dan sertifikat modul.', 'Modules, stories, challenges, visualizers, and module certificates.')],
  [pilih('Tantangan Tier 4 dan 5', 'Tier 4 and 5 challenges'), pilih('Setara pekerjaan industri dan komponen dari paper.', 'On par with industry work and components from papers.')],
  [pilih('Semua visualizer, termasuk modelmu sendiri', 'Every visualizer, including your own model'), pilih('Unggah hasil training RF-DETR atau YOLO26 dan bedah arsitektur serta evaluasinya.', 'Upload your trained RF-DETR or YOLO26 and inspect its architecture and evaluation.')],
  [pilih('Akademi', 'Academy'), pilih('Kursus graph database dan RF-DETR.', 'Courses on graph databases and RF-DETR.')],
  [pilih('Ujian akhir bersertifikat', 'Certified final exams'), pilih('Python & Data dan Rust, dinilai di server.', 'Python & Data and Rust, graded on the server.')],
  [pilih('30 soal Bongkar Kode AI', '30 Break the AI Code problems'), pilih('Latihan menemukan kesalahan yang lolos tanpa error.', 'Practice finding mistakes that raise no error.')],
];
