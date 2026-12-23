/** Visual voxel: thread sebagai pekerja di jalurnya masing-masing, channel sebagai pipa pesan, Mutex sebagai brankas dengan satu kunci. */
import type { Aktor } from '../voxel/mesin';
import { NADA, brankas, kunciEmas, nilai, tangki, ubin } from '../voxel/benda';
import { teman } from '../voxel/model';
import { MON } from '../voxel/rangkai';
import { susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR } from './isi/Konkurensi';

const EN: Terjemah = {
  thread: { nama: 'spawn & join', kata: [
    '`thread::spawn` starts a **new line of work** that runs at the same time as `main`. The closure holds the job.', 'The second thread adds up the other half. Two CPU cores can work at once.',
    '`h1.join()` makes `main` **wait** until `t1` is done, then receives its return value (a `Result`, because a thread can panic).', '`h2.join()` waits for `t2`. The order in which threads finish isn\'t fixed, but `join` guarantees that the result is there.',
    'The results are combined: 500500. Forget the `join` and `main` may finish first, ending the program before the threads are done.'] },
  channel: { nama: 'channel (mpsc)', kata: [
    '`mpsc::channel()` makes a pipe: many senders (`tx`), one receiver (`rx`). Data is **moved** through the pipe, not shared.',
    ...([[1, 'A1'], [2, 'B1'], [1, 'A2'], [2, 'B2']] as const).map(([i, p]) => `\`t${i}\` calls \`tx.send("${p}")\`. Ownership of the value moves into the pipe.`), ...['A1', 'B1', 'A2', 'B2'].map((p) => `\`for msg in rx\` takes the oldest message: ${p}.`),
    'All senders have been dropped: `rx` knows there will be no more messages, so the loop ends by itself. Safe, without a single lock.'] },
  mutex: { nama: 'Arc<Mutex<T>>', kata: [
    '`Arc<Mutex<i32>>`: **Arc** = many owners across threads (an atomic counter), **Mutex** = a safe that only one thread can open at a time.', 'Every thread gets a copy of the `Arc` (not of the data). strong_count becomes 4.',
    ...[1, 2, 3].map((i) => `\`t${i}\` calls \`lock()\` and gets the key. Other threads that want to get in have to **wait**. The value goes up to ${i}.`),
    'The key is returned automatically when the guard leaves its scope (you can\'t forget to `unlock`). The final result is certainly 3: no *data race*. Without the Mutex, this code **doesn\'t compile**.'] },
};
const W = [NADA.jingga, NADA.merahMuda, NADA.langit, NADA.hijau];
const isi = susun({
  rust: true, judul: ['Concurrency tanpa takut', 'Fearless concurrency'], daftar: DAFTAR, en: EN,
  nama: { jumlah: 'sum', pesan: 'msg', terima: 'got', hasil: 'result', 'guard di-drop, kunci dilepas': 'guard dropped, key returned' }, tema: { thread: 'gugur', channel: 'pantai', mutex: 'malam' },
  gambar: (s, { t }) => {
    const a: Aktor[] = [], P = s.pipa || s.brankas ? 48 : 68, x0 = -46, m = s.jalur.length, y = (i: number) => 40 - i * (m > 3 ? 13.5 : 17);
    s.jalur.forEach((j, i) => {
      const w = W[i]!, l = Math.max(2, Math.round(P * j.progres)), x = x0 + Math.max(4, Math.min(P - 3, P * j.progres));
      a.push({ id: `n${i}`, buat: () => ubin(j.nama, w, { l: 14, t: 7, huruf: 4 }), p: [x0 - 9, y(i), 0], masuk: 'jatuh' }, { id: `j${i}`, buat: () => ubin('', 0x8a94b8, { l: P, t: 2, d: 12 }), p: [x0 + P / 2, y(i), 0], masuk: 'muncul' }, { id: `p${i}`, rupa: `${l}`, buat: () => ubin('', w, { l, t: 1, d: 10 }), p: [x0 + l / 2, y(i) + 2, 0], masuk: 'diam' });
      a.push({ id: `o${i}`, buat: () => teman((i + 4) % 5), p: [x, y(i) + 3, 0], k: m > 3 ? 0.55 : 0.68, masuk: 'jatuh', h: 3, mood: j.status === 'tunggu' ? 'sedih' : j.status === 'selesai' ? 'bangga' : 'senang', apung: j.status === 'kerja' ? 0.7 : 0, label: j.status === 'tidur' ? undefined : { teks: `${j.status === 'tunggu' ? t('menunggu', 'waiting') : j.status === 'selesai' ? t('selesai', 'done') : j.status === 'kunci' ? 'lock()' : t('bekerja', 'working')}${j.catatan ? ` ${j.catatan}` : ''}`, warna: j.status === 'tunggu' ? '#5b6586' : j.status === 'selesai' ? '#23804a' : '#1f43bf' } });
      if (j.status === 'kunci') a.push({ id: 'kunci', buat: kunciEmas, p: [x + 7, y(i) + 5, 6], masuk: 'jatuh', apung: 0.6 });
    });
    if (s.pipa) { a.push({ id: 'pipa', buat: () => tangki(22, 44), p: [20, 0, 0], masuk: 'jatuh', data: { isi: 0 }, label: { teks: 'channel', kode: true, warna: '#1672a3' } }); s.pipa.isi.forEach((q, k) => a.push({ id: `m${q}`, buat: () => nilai(`"${q}"`, 'str', { t: 8, huruf: 4.4 }), p: [20, 3 + k * 10.2, 0], masuk: [x0 + 30, y(s.pipa!.dari ?? 1) + 6, 4], h: 14, k: 0.95 })); }
    if (s.brankas) a.push({ id: 'brankas', rupa: `${s.brankas.nilai}-${s.brankas.pemegang !== undefined}`, buat: () => brankas('Mutex<i32>', String(s.brankas!.nilai), s.brankas!.pemegang !== undefined), p: [22, 6, 0], masuk: 'diam', label: { teks: `Arc strong_count = ${s.brankas.arc}`, kode: true, warna: '#5d3bb0' } });
    return { aktor: a, mon: MON, kam: { x: 0, y: 27, j: 144 } };
  },
});
export default visual(isi, undefined, false);
