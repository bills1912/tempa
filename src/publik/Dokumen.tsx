/** Syarat layanan, kebijakan privasi, dan kebijakan refund. Nama penjual dan kontak diisi admin di Pengaturan. */
import type { InfoSaya } from '../lib/types';
import { pilih, useBahasa } from '../lib/bahasa';
import { Publik } from './Publik';

type Bagian = [[string, string], ([string, string] | [string, string][])[]];
const TANGGAL: [string, string] = ['Berlaku sejak 26 Desember 2026', 'In effect from 26 December 2026'];
const JUDUL = { syarat: ['Syarat layanan', 'Terms of service'], privasi: ['Kebijakan privasi', 'Privacy policy'], refund: ['Kebijakan refund', 'Refund policy'] } as const;

const ISI: Record<keyof typeof JUDUL, Bagian[]> = {
  syarat: [
    [['Layanan', 'The service'], [['Tempa adalah tempat latihan coding di web. Sebagian isi gratis, sebagian memerlukan paket Pro. Daftar isi tiap paket tertulis di halaman depan.', 'Tempa is a coding practice site. Some content is free and some needs the Pro plan. What each plan includes is listed on the front page.']]],
    [['Akun', 'Your account'], [['Satu akun untuk satu orang. Jaga kata sandimu dan jangan membagikan akun. Kalau usiamu di bawah 18 tahun, minta izin orang tua atau wali sebelum mendaftar dan membayar.', 'One account per person. Keep your password safe and do not share the account. If you are under 18, ask a parent or guardian before signing up or paying.']]],
    [['Pembayaran', 'Payment'], [['Paket dibayar di muka untuk 30 atau 365 hari. Tidak ada perpanjangan otomatis. Harga yang berlaku adalah harga yang tampil saat kamu membuat pesanan.', 'Plans are paid up front for 30 or 365 days. There is no automatic renewal. The price that applies is the one shown when you place the order.']]],
    [['Yang tidak boleh', 'What is not allowed'], [[['Menyalin, menjual, atau menyebarkan materi, soal, tes, dan solusi Tempa.', 'Copying, selling, or distributing Tempa lessons, problems, tests, or solutions.'], ['Mengganggu layanan, membobol akun orang lain, atau memalsukan hasil belajar.', 'Disrupting the service, breaking into other accounts, or faking learning results.']]]],
    [['Skor dan lencana', 'Scores and badges'], [['Skor dan lencana dihitung dari tes yang berjalan di perangkatmu. Keduanya membantu memantau kemajuan dan bukan sertifikat kompetensi.', 'Scores and badges come from tests that run on your device. They help you track progress and are not a certificate of competence.']]],
    [['Perubahan dan penghentian', 'Changes and ending'], [['Isi bisa bertambah atau diperbaiki. Kalau layanan dihentikan saat paketmu masih aktif, sisa masa aktif dikembalikan secara proporsional. Akun yang melanggar syarat bisa dinonaktifkan.', 'Content may be added or corrected. If the service ends while your plan is active, the unused time is refunded proportionally. Accounts that break these terms may be disabled.']]],
    [['Batas tanggung jawab', 'Limits'], [['Materi dibuat untuk belajar. Periksa kembali kode sebelum memakainya di pekerjaan. Hak konsumen menurut hukum Indonesia tetap berlaku.', 'The material is for learning. Check code yourself before using it at work. Your consumer rights under Indonesian law still apply.']]],
  ],
  privasi: [
    [['Data yang disimpan', 'What we store'], [[['Akun: nama, username, email bila diisi, dan kata sandi dalam bentuk hash.', 'Account: name, username, email if given, and your password as a hash.'], ['Belajar: skor, riwayat percobaan, menit latihan, dan petunjuk yang dibuka.', 'Learning: scores, attempt history, practice minutes, and hints opened.'], ['Keamanan: alamat IP, jenis browser, dan catatan masuk selama 90 hari. Sesi yang sudah lama dihapus setelah 30 hari.', 'Security: IP address, browser type, and sign-in log for 90 days. Old sessions are deleted after 30 days.'], ['Pembayaran: nomor pesanan, paket, jumlah, dan status. Nomor kartu tidak pernah masuk ke Tempa.', 'Payment: order number, plan, amount, and status. Card numbers never reach Tempa.'], ['Daftar tunggu: email dan waktu mendaftar.', 'Waitlist: email and sign-up time.']]]],
    [['Kodemu', 'Your code'], [['Python, R, SQL, dan JavaScript berjalan di browsermu dan kodenya tidak dikirim ke server Tempa. Kode Rust dikirim ke Rust Playground (play.rust-lang.org) untuk dijalankan, jadi jangan menulis data pribadi di sana. Draf kode disimpan di browsermu.', 'Python, R, SQL, and JavaScript run in your browser and the code is not sent to Tempa. Rust code is sent to the Rust Playground (play.rust-lang.org) to run, so do not put personal data in it. Code drafts stay in your browser.']]],
    [['Untuk apa dipakai', 'Why we use it'], [['Untuk menjalankan akun, menyimpan kemajuan, memproses pembayaran, menjaga keamanan, dan mengirim kabar yang kamu minta. Data tidak dijual dan tidak dipakai untuk iklan.', 'To run your account, save progress, process payments, keep things secure, and send news you asked for. Data is not sold or used for advertising.']]],
    [['Pihak yang ikut memproses', 'Who helps process it'], [[['Railway: server dan database, di Amerika Serikat.', 'Railway: server and database, in the United States.'], ['Supabase, bila cadangan di luar server dinyalakan: salinan database, di Singapura, paling banyak 30 salinan harian.', 'Supabase, when off-server backups are on: database copies, in Singapore, at most 30 daily copies.'], ['Cloudflare Turnstile: pemeriksaan bot.', 'Cloudflare Turnstile: bot checks.'], ['jsDelivr dan webR: mengirim mesin Python, SQL, dan R ke browsermu.', 'jsDelivr and webR: deliver the Python, SQL, and R engines to your browser.'], ['Midtrans, bila kamu membayar lewat halaman pembayarannya.', 'Midtrans, if you pay through its payment page.'], ['Resend, bila kami mengirim email.', 'Resend, when we send email.']]]],
    [['Hakmu', 'Your rights'], [['Di Pengaturan kamu bisa mengunduh data, mengganti email, dan menghapus akun. Akun yang dihapus hilang dari database saat itu juga dan dari cadangan paling lama setelah 30 salinan harian berikutnya. Catatan pesanan disimpan untuk pembukuan. Untuk keluar dari daftar tunggu, hubungi kontak di bawah.', 'In Settings you can download your data, change your email, and delete your account. A deleted account leaves the database right away and leaves the backups after at most 30 more daily copies. Order records are kept for bookkeeping. To leave the waitlist, use the contact below.']]],
    [['Penyimpanan di browser', 'Browser storage'], [['Tempa memakai satu cookie untuk sesi masuk dan penyimpanan browser untuk bahasa, tampilan, dan draf. Hitungan penggunaan di server tidak menyimpan identitas.', 'Tempa uses one cookie for your session and browser storage for language, appearance, and drafts. Usage counts on the server hold no identity.']]],
  ],
  refund: [
    [['7 hari pertama', 'The first 7 days'], [['Uang kembali penuh bila kamu memintanya dalam 7 hari sejak pembayaran pertama. Tidak perlu alasan. Akses Pro berhenti setelah refund diproses.', 'You get a full refund if you ask within 7 days of your first payment. No reason needed. Pro access stops once the refund is processed.']]],
    [['Setelah 7 hari', 'After 7 days'], [['Refund diberikan untuk pembayaran ganda, akses yang tidak pernah aktif, atau gangguan dari pihak kami yang membuat isi Pro tidak bisa dipakai lebih dari 3 hari berturut-turut. Untuk gangguan, pilihannya perpanjangan masa aktif atau refund proporsional.', 'Refunds are given for duplicate payments, access that never became active, or a fault on our side that keeps Pro content unusable for more than 3 days in a row. For faults, you choose between extra time and a proportional refund.']]],
    [['Cara meminta', 'How to ask'], [['Kirim nomor pesanan ke kontak di bawah. Nomornya ada di halaman Langganan. Permintaan dibalas paling lama 3 hari kerja, lalu dana dikirim ke metode pembayaran asal bila tersedia, atau ke rekening atas namamu.', 'Send your order number to the contact below. You can find it on the Subscription page. We reply within 3 working days, then return the money to the original payment method where possible, or to a bank account in your name.']]],
  ],
};

export function Dokumen({ jenis, info }: { jenis: keyof typeof JUDUL; info: InfoSaya }) {
  useBahasa();
  const j = JUDUL[jenis], { penjual, kontak } = info.jual ?? { penjual: '', kontak: '' };
  return (
    <Publik info={info} judul={pilih(j[0], j[1])}>
      <article className="dok">
        <h1>{pilih(j[0], j[1])}</h1><p>{pilih(...TANGGAL)}</p>
        {ISI[jenis].map(([h, isi]) => <section key={h[0]}><h2>{pilih(...h)}</h2>{isi.map((x, k) => (Array.isArray(x[0]) ? <ul key={k}>{(x as [string, string][]).map((y) => <li key={y[0]}>{pilih(...y)}</li>)}</ul> : <p key={k}>{pilih(...(x as [string, string]))}</p>))}</section>)}
        <section><h2>{pilih('Kontak', 'Contact')}</h2><p>{penjual || 'Bill Van Ricardo Zalukhu'}{kontak ? <> · {/^[^\s@]+@[^\s@]+$/.test(kontak) ? <a href={`mailto:${kontak}`}>{kontak}</a> : kontak}</> : <> · <a href="https://github.com/bills1912" target="_blank" rel="noopener noreferrer">github.com/bills1912</a></>}</p></section>
      </article>
    </Publik>
  );
}
