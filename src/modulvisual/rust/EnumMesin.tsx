/** Visual voxel: struct sebagai cetak biru yang melahirkan kapal, dan enum + match sebagai lampu lalu lintas. */
import type { Aktor } from '../voxel/mesin';
import { NADA, kapal, lampuLalin, mobil, panah, ubin } from '../voxel/benda';
import { MON } from '../voxel/rangkai';
import { papanKartu, susun, visual, type Terjemah } from '../voxel/susun';
import { DAFTAR, LENGAN } from './isi/EnumMesin';

const W = { Merah: 'Red', Hijau: 'Green', Kuning: 'Yellow' }, SIKLUS = ['Merah', 'Hijau', 'Kuning', 'Merah', 'Hijau'] as const;
const EN: Terjemah = {
  struct: { nama: 'struct, impl & methods', kata: [
    'A `struct` is a **blueprint**: a list of fields and their types. There is no real ship in memory yet.',
    '`Ship::new` is an *associated function* (no `self`) that fills in every field and returns `Self`. The first instance is born!',
    '`ship.load(12)` calls a method with `&mut self`: the method **borrows to write**, so the `cargo` field may change. That is why `ship` has to be `let mut`.',
    '`info(&self)` only **borrows to read**: it builds a text from the fields without changing anything.',
    'Choose the method receiver for the job: `&self` reads, `&mut self` changes, `self` takes over (the instance is used up).'] },
  enum: { nama: 'enum + match', kata: [
    '`enum Light` has exactly three **variants**. A value of type `Light` is always one of them; it can\'t be "half red".',
    ...[0, 1, 2, 3].flatMap((k) => { const a = SIKLUS[k]!, b = SIKLUS[k + 1]!; return [`\`next()\`: \`match self\` matches \`Light::${W[a]}\` with arm ${['Merah', 'Hijau', 'Kuning'].indexOf(a) + 1}.`, b === 'Hijau' ? 'The light turns `Green`, so the car may go! This is a **state machine**: the next state is decided by a `match` on the current one.' : `The state becomes \`${W[b]}\`.`]; }),
    'If a `Broken` variant is added one day, the compiler points straight at every `match` that doesn\'t handle it yet (*non-exhaustive*). A forgotten state can\'t slip through.'] },
};
const isi = susun({
  rust: true, judul: ['Struct dan enum', 'Structs and enums'], daftar: DAFTAR, en: EN,
  nama: { Kapal: 'Ship', kapal: 'ship', nama: 'name', panjang: 'length', muatan: 'cargo', muat: 'load', ton: 'tons', Lampu: 'Light', berikut: 'next', Merah: 'Red', Kuning: 'Yellow', Hijau: 'Green' }, tema: { struct: 'pantai', enum: 'gugur' },
  gambar: (s, { n, t }) => {
    const a: Aktor[] = [];
    if (s.jenis === 'struct') {
      const q = s.instance, bid = (f: 'nama' | 'panjang' | 'muatan', v: string) => ({ t: `${n(f)}: ${v}`, latar: s.sorot === f ? (s.mode === 'tulis' ? '#ffd9a8' : '#cfe4ff') : undefined });
      a.push(papanKartu('biru', [-43, 8, -4], { l: 36, judul: n('struct Kapal'), warna: NADA.biru, huruf: 4.2, baris: [{ t: `${n('nama')}: String`, latar: '#dbe8ff' }, { t: `${n('panjang')}: u32`, latar: '#dbe8ff' }, { t: `${n('muatan')}: u32`, latar: '#dbe8ff' }] }, { label: { teks: t('cetak biru', 'blueprint'), warna: '#1f43bf' } }));
      if (q) a.push({ id: 'pn', buat: () => panah(NADA.jingga, 'kanan'), p: [-20, 22, 4], masuk: 'muncul', apung: 0.5, label: { teks: '::new()', kode: true, warna: '#c2450f' } }, papanKartu('inst', [6, 26, -4], { l: 38, judul: n('let mut kapal'), warna: NADA.jingga, huruf: 4.2, baris: [bid('nama', '"Sinar"'), bid('panjang', String(q.panjang)), bid('muatan', String(q.muatan))] }, { masuk: [-40, 20, 4], tunda: 0.3 }), { id: 'kapal', buat: kapal, p: [6, 0, 6], k: 1.1, masuk: 'jatuh', tunda: 0.6 });
      if (q && q.muatan) [0, 1].forEach((k) => a.push({ id: `mu${k}`, buat: () => ubin('6t', NADA.hijau, { l: 8, t: 6, huruf: 3.6, d: 6 }), p: [7 + k * 8, 7, 7], masuk: 'jatuh', tunda: 0.4 + k * 0.25, h: 20 }));
      return { aktor: a, mon: MON, ket: s.method && n(s.method) };
    }
    const i = ['Merah', 'Kuning', 'Hijau'].indexOf(s.lampu) as 0 | 1 | 2, jalan = s.lampu === 'Hijau';
    a.push({ id: 'jalan', buat: () => ubin('', 0x4a5272, { l: 96, t: 1, d: 18 }), p: [-14, 0, 14], masuk: 'diam' }, { id: 'lampu', rupa: s.lampu, buat: () => lampuLalin(i), p: [-26, 0, -2], masuk: 'diam', k: 0.92 }, { id: 'mobil', buat: () => mobil(), p: [jalan ? 26 : -48, 1, 14], k: 0.9, masuk: 'diam', h: 0 });
    a.push(papanKartu('match', [11, 17, -8], { l: 54, judul: 'match self', warna: NADA.ungu, huruf: 3.6, baris: LENGAN.map((l, k) => ({ t: n(l), latar: s.lengan === k ? '#ffe48a' : undefined })) }, { masuk: 'diam' }));
    return { aktor: a, ket: s.transisi && n(s.transisi) };
  },
});
export default visual(isi, undefined, false);
