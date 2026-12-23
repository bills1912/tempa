/** Visual voxel: Option sebagai kotak hadiah yang harus dibuka lewat match, dan Result yang turun antar-function lalu naik lift ekspres `?` bila Err. */
import { useMemo, useState } from 'react';
import { TombolPanggung } from '../Panggung';
import type { Aktor } from '../voxel/mesin';
import { NADA, bingkai, kado, nilai, panah, ubin } from '../voxel/benda';
import { MON } from '../voxel/rangkai';
import { papanKartu, susun, type Terjemah } from '../voxel/susun';
import { VisualVoxel } from '../voxel/Voxel';
import { KOTA, LANTAI, skOption, skTanya } from './isi/OptionResult';

function en(cari: string, teks: string): Terjemah {
  const i = KOTA.indexOf(cari), batas = i >= 0 ? i : KOTA.length - 1, o = [`We are looking for \`"${cari}"\`. The result **may or may not exist**: the honest type for that is \`Option<usize>\`, not a magic number like -1.`];
  for (let k = 0; k <= batas; k++) o.push(KOTA[k] === cari ? `\`${KOTA[k]}\` matches at index ${k}!` : `\`${KOTA[k]}\` isn't the one, move on.`);
  if (i >= 0) o.push(`\`return Some(${i})\`: the value is wrapped in a gift box, \`Some\`. The caller **can't** use the number without opening the box.`, '`match` opens the box: the `Some(i)` arm matches and `i` holds the contents right away.');
  else o.push('Everything has been checked and nothing matches: the function returns `None`, an empty box.', '`match` **forces** us to handle the `None` arm. In other languages, forgetting the null check is a classic bug; in Rust it doesn\'t get past the compiler.');
  o.push('A shortcut: `find(..).unwrap_or(0)` gives the contents of the box or a fallback. Avoid `unwrap()` in real code, because an empty box makes it panic.');
  const angka = /^-?\d+$/.test(teks), negatif = angka && Number(teks) < 0, r = [`\`main\` calls \`register("${teks}")\`.`, '`register` calls `parse_age(text)?` and goes down one floor.', '`parse::<u8>()` tries to turn the text into a number from 0 to 255. The outcome is a `Result`: `Ok(number)` or `Err(reason)`.'];
  if (!angka || negatif) r.push(`\`"${teks}"\` can't become a \`u8\`${negatif ? ' (a u8 has no negative numbers)' : ''}. \`map_err\` replaces the technical error with a clear message: \`Err("not a number")\`.`, '`?` sees an `Err`: it **returns at once** from the function and takes the express lift up. The lines after it in `parse_age` and `register` don\'t run at all.', 'In the end `main` decides: the `Err(e)` arm prints the message. One question mark replaces layers of `match` for passing errors on.');
  else r.push(`It worked: \`Ok(${teks})\`. \`?\` opens the \`Ok\` and hands ${teks} to the variable, and the code just goes on.`, `\`parse_age\` returns \`Ok(${teks})\`, the \`?\` in \`register\` opens it again, and \`register\` wraps the final result.`, 'Back in `main`, the `Ok(u)` arm runs. Try the input "abc" to see the `?` express lift at work.');
  return { option: { nama: 'Option: Some / None', kata: o }, tanya: { nama: 'Result & the ? operator', kata: r } };
}
export default function OptionResult({ skenario }: { skenario?: string }) {
  const [kota, setKota] = useState('Medan'), [teks, setTeks] = useState('21');
  const isi = useMemo(() => susun({
    rust: true, judul: ['Option dan Result', 'Option and Result'], daftar: [skOption(kota), skTanya(teks)], en: en(kota, teks),
    nama: { cari: 'find', daftar: 'register', nama: 'name', kota: 'city', 'ada di index': 'found at index', 'tidak ditemukan': 'not found', teks: 'text', umur: 'age', parse_umur: 'parse_age', hasil: 'result', 'bukan angka': 'not a number', terdaftar: 'registered', gagal: 'failed' }, khusus: { option: { daftar: 'list' } }, tema: { option: 'sakura', tanya: 'malam' },
    gambar: (s, { n, t }) => {
      const a: Aktor[] = [];
      if (s.jenis === 'option') {
        KOTA.forEach((k, i) => a.push({ id: `k${i}`, rupa: `${s.ketemu === i}-${s.cek === i}`, buat: () => ubin(`[${i}] ${k}`, s.ketemu === i ? NADA.hijau : s.cek === i ? NADA.kuning : NADA.biru, { l: 40, t: 9, huruf: 3.8, d: 6 }), p: [-41 + (s.cek === i ? 3 : 0), 34 - i * 11, 0], masuk: 'jatuh', tunda: i * 0.08 }));
        if (s.kotak) { a.push({ id: 'kado', rupa: `${s.kotak}-${!!s.buka}`, buat: () => kado(s.kotak === 'none', !!s.buka), p: [5, 0, 4], masuk: 'jatuh', label: s.buka ? undefined : { teks: s.kotak === 'some' ? `Some(${s.ketemu})` : 'None', kode: true, warna: s.kotak === 'some' ? '#c0307a' : '#5b6586' } }); if (s.buka && s.kotak === 'some') a.push({ id: 'isi', buat: () => nilai(String(s.ketemu), 'khusus', { t: 11, huruf: 7 }), p: [6, 20, 4], masuk: [0, 5, 2], h: 10, tunda: 0.4, apung: 0.7 }); }
        a.push(papanKartu('match', [15, 36, -6], { l: 38, judul: 'match', warna: NADA.ungu, huruf: 4, baris: [{ t: 'Some(i) => …', latar: s.lengan === 'some' ? '#ffe48a' : undefined }, { t: 'None => …', latar: s.lengan === 'none' ? '#ffe48a' : undefined }] }, { masuk: 'diam' }));
        return { aktor: a, mon: MON, ket: s.buka && s.kotak === 'none' ? t('kotaknya kosong', 'the box is empty') : undefined };
      }
      const y = (i: number) => 38 - i * 17.5;
      LANTAI.forEach((l, i) => a.push({ id: `l${i}`, rupa: `${s.aktif === i}`, buat: () => bingkai(n(l), s.aktif === i ? 'aktif' : undefined, 56), p: [-33, y(i), -4], masuk: 'jatuh', tunda: i * 0.12 }));
      a.push({ id: 'poros', buat: () => ubin('', 0x39436f, { l: 18, t: 56, d: 3 }), p: [24, 0, -9], masuk: 'diam' }, { id: 'lift', rupa: `${!!s.lift}`, buat: () => ubin('?', s.lift ? NADA.merah : NADA.abu, { l: 15, t: 13, huruf: 9, d: 8 }), p: [24, y(s.lift ? 0 : s.lantai) - 2, -3], masuk: 'diam', h: 0 });
      if (s.lift) a.push({ id: 'naik', buat: () => panah(NADA.merah, 'atas'), p: [24, 18, 4], masuk: 'muncul', apung: 1, k: 1.3 });
      if (s.paket) { const q = s.paket; a.push({ id: 'paket', rupa: q.teks, buat: () => nilai(n(q.teks), q.jenis === 'ok' ? 'str' : q.jenis === 'err' ? 'merah' : 'int', { t: 9, huruf: 4.2 }), p: [s.lift ? 0 : -20, y(s.lift ? 0 : s.lantai) + 9, 4], masuk: 'jatuh', h: 6 }); }
      return { aktor: a, mon: MON, kam: { x: 0, y: 27, j: 144 }, tag: s.lift ? 'return Err(…)' : undefined };
    },
  }), [kota, teks]);
  return <VisualVoxel isi={isi} awal={skenario} py={false} kunci={`${kota}-${teks}`} kontrol={
    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-400">
      <span className="font-bold">cari:</span>{[...KOTA.slice(0, 2), 'Bogor'].map((k) => <TombolPanggung key={k} aktif={k === kota} onClick={() => setKota(k)}>{k}</TombolPanggung>)}
      <span className="ml-2 font-bold">umur:</span>{['21', 'abc', '-5'].map((k) => <TombolPanggung key={k} aktif={k === teks} onClick={() => setTeks(k)}>"{k}"</TombolPanggung>)}
    </div>} />;
}
