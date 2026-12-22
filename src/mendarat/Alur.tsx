import { useState } from 'react';
import { pilih } from '../lib/bahasa';
import { POIN } from '../../shared/kurikulum/index.ts';

const angka = (n: number) => new Intl.NumberFormat(pilih('id-ID', 'en-US')).format(n);

function HitungSkor() {
  const [lolos, setLolos] = useState(8);
  const [petunjuk, setPetunjuk] = useState(1);
  const [catatan, setCatatan] = useState(2);
  const [solusi, setSolusi] = useState(false);
  const skor = Math.round(POIN[3] * (lolos / 10) ** 2 * Math.max(0.55, 1 - 0.15 * petunjuk) * (1 - Math.min(0.2, 0.03 * catatan)) * (solusi ? 0.3 : 1));
  const G = ({ id, label, nilai, maks, ubah }: { id: string; label: string; nilai: number; maks: number; ubah: (n: number) => void }) => (
    <div className="geser"><label htmlFor={id}>{label}</label><b>{nilai}</b><input id={id} type="range" min={0} max={maks} value={nilai} onChange={(e) => ubah(Number(e.target.value))} /></div>
  );
  return (
    <div className="skor kotak-isi">
      <div className="skor-atas">
        <h3>{pilih('Hitung skormu', 'Work out your score')}</h3>
        <p>{pilih(`Contoh untuk tantangan Tier 3 bernilai ${POIN[3]} poin. Rumusnya sama dengan yang dipakai Tempa.`, `An example for a Tier 3 challenge worth ${POIN[3]} points, using the same formula as Tempa.`)}</p>
      </div>
      <output className="skor-angka">{angka(skor)}<small>/ {angka(POIN[3])}</small></output>
      <div className="skor-geser">
        {G({ id: 's-lolos', label: pilih('Tes yang lolos, dari 10', 'Tests passed, out of 10'), nilai: lolos, maks: 10, ubah: setLolos })}
        {G({ id: 's-petunjuk', label: pilih('Petunjuk yang dibuka', 'Hints opened'), nilai: petunjuk, maks: 3, ubah: setPetunjuk })}
        {G({ id: 's-catatan', label: pilih('Catatan gaya kode', 'Code style notes'), nilai: catatan, maks: 7, ubah: setCatatan })}
        <label className="centang"><input type="checkbox" checked={solusi} onChange={(e) => setSolusi(e.target.checked)} />{pilih('Solusi referensi sudah dibuka', 'Reference solution opened')}</label>
      </div>
    </div>
  );
}

export function Alur() {
  const LANGKAH = [
    [pilih('Baca kasusnya', 'Read the case'), pilih('Tiap tantangan dibuka dengan masalah nyata dan standar yang harus dipenuhi. Contohnya, menggabungkan deteksi kapal yang terhitung dua kali di potongan citra satelit yang saling tumpang tindih.', 'Each challenge opens with a real problem and the standard you have to meet. For example, merging ships that were detected twice across overlapping satellite image tiles.')],
    [pilih('Tulis kodenya', 'Write the code'), pilih('Editornya sudah ada di halaman soal. Python, R, SQL, dan JavaScript berjalan langsung di browsermu tanpa instalasi, dan drafmu tersimpan otomatis.', 'The editor is right on the problem page. Python, R, SQL, and JavaScript run in your browser with nothing to install, and your draft saves automatically.')],
    [pilih('Jalankan tesnya', 'Run the tests'), pilih('Tes otomatis memeriksa hasil sampai ke kasus tepi, seperti data kosong atau nilai yang hilang. Catatan gaya menunjukkan baris mana yang masih perlu dirapikan.', 'Automated tests check your result down to edge cases such as empty data or missing values. Style notes point to the lines that still need tidying.')],
    [pilih('Lihat skormu', 'See your score'), pilih('Skor naik kalau tesnya lolos dan kodenya rapi, lalu berkurang kalau kamu membuka petunjuk atau solusi. Soalnya bisa dicoba lagi kapan saja, dan nilai terbaik yang disimpan.', 'Your score goes up with passing tests and clean code, and down when you open hints or the solution. Retry any time and only your best result is kept.')],
  ];
  return (
    <div className="alur">
      <ol>{LANGKAH.map(([j, t], i) => <li key={j} className="kotak-isi"><b>{i + 1}</b><h3>{j}</h3><p>{t}</p></li>)}</ol>
      <HitungSkor />
    </div>
  );
}
