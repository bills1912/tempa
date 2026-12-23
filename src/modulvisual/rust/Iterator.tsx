/** Visual voxel interaktif: iterator sebagai jalur sortir yang malas. Setiap `next()` menarik satu nilai melewati filter, map, lalu consumer. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { PanggungBebas, TombolPanggung } from '../Panggung';
import type { Mood } from '../Karakter';
import { warnaiRs } from '../../lib/sorot';
import type { Aktor } from '../voxel/mesin';
import { NADA, nampan, nilai, pos, ubin } from '../voxel/benda';
import { ban, mesinCetak } from '../voxel/model';
import { PanggungAdegan, PotretVoxel, usePilih, type S } from '../voxel/Voxel';

type Pesan = { id: string; en: string; mood?: Mood };
type Pos = 'sumber' | 'filter' | 'buang' | 'map' | 'hasil';
type Item = { id: number; asli: number; nilai: number; pos: Pos };
const FILTER = { genap: { kode: '.filter(|x| x % 2 == 0)', f: (x: number) => x % 2 === 0 }, ganjil: { kode: '.filter(|x| x % 2 == 1)', f: (x: number) => x % 2 === 1 }, besar: { kode: '.filter(|x| *x > 3)', f: (x: number) => x > 3 } };
const MAP = { kuadrat: { kode: '.map(|x| x * x)', f: (x: number) => x * x }, kali10: { kode: '.map(|x| x * 10)', f: (x: number) => x * 10 }, tambah1: { kode: '.map(|x| x + 1)', f: (x: number) => x + 1 } };
const UJUNG = { sum: '.sum::<i32>()', collect: '.collect::<Vec<_>>()', take: '.take(3).collect::<Vec<_>>()', tanpa: '; // belum ada consumer' };
type KF = keyof typeof FILTER; type KM = keyof typeof MAP; type KU = keyof typeof UJUNG;

const isiClosure = (k: string) => k.slice(k.indexOf('|', k.indexOf('|') + 1) + 2, -1);

export default function Iterator() {
  const p = usePilih();
  const [kf, setKf] = useState<KF>('genap');
  const [km, setKm] = useState<KM>('kuadrat');
  const [ku, setKu] = useState<KU>('sum');
  const awal = useMemo(() => Array.from({ length: 8 }, (_, i) => ({ id: i, asli: i + 1, nilai: i + 1, pos: 'sumber' as Pos })), []);
  const [items, setItems] = useState<Item[]>(awal);
  const [sibuk, setSibuk] = useState(false);
  const [aktif, setAktif] = useState<Pos | null>(null);
  const [auto, setAuto] = useState(false);
  const [pesan, setPesan] = useState<Pesan>({ id: 'Iterator di Rust **malas** (*lazy*): `filter` dan `map` hanya resep. Tekan **next()** untuk menarik satu nilai melewati seluruh rantai.', en: 'Iterators in Rust are **lazy**: `filter` and `map` are only recipes. Press **next()** to pull one value through the whole chain.', mood: 'senang' });
  const t = useRef<ReturnType<typeof setTimeout>[]>([]);
  const reset = () => { t.current.forEach(clearTimeout); setItems(awal.map((x) => ({ ...x }))); setSibuk(false); setAktif(null); setAuto(false); };
  useEffect(reset, [kf, km, ku]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => t.current.forEach(clearTimeout), []);

  const hasil = items.filter((x) => x.pos === 'hasil');
  const selesai = ku === 'take' ? hasil.length >= 3 : !items.some((x) => x.pos === 'sumber');
  const nanti = (ms: number, f: () => void) => { t.current.push(setTimeout(f, ms)); };
  const ubah = (id: number, p: Partial<Item>) => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const tarik = () => {
    if (sibuk) return;
    if (ku === 'tanpa') { setPesan({ en: 'Without a consumer (`sum`, `collect`, `for`, ...) nobody calls `next()`. This chain does nothing at all! The compiler even warns you: *iterators are lazy and do nothing unless consumed*.', id: 'Tanpa consumer (`sum`, `collect`, `for`, ...) tidak ada yang memanggil `next()`. Rantai ini tidak mengerjakan apa pun! Compiler bahkan memperingatkan: *iterators are lazy and do nothing unless consumed*.', mood: 'kaget' }); return; }
    if (selesai) { setPesan({ en: ku === 'take' ? '`take(3)` already has 3 values, so it **stops pulling**. The numbers left in the source are never touched at all: that is the advantage of being lazy.' : 'The source is empty: `next()` returns `None` and the consumer is done.', id: ku === 'take' ? `\`take(3)\` sudah mendapat 3 nilai, jadi ia **berhenti menarik**. Sisa angka di sumber tidak pernah disentuh sama sekali: inilah keuntungan lazy.` : 'Sumber habis: `next()` mengembalikan `None`, consumer selesai.', mood: 'bangga' }); setAuto(false); return; }
    const it = items.find((x) => x.pos === 'sumber');
    if (!it) return;
    setSibuk(true);
    setAktif('filter'); ubah(it.id, { pos: 'filter' });
    setPesan({ en: `\`next()\` pulls \`${it.asli}\` from \`1..=8\` into \`filter\`.`, id: `\`next()\` menarik \`${it.asli}\` dari \`1..=8\` ke \`filter\`.`, mood: 'mikir' });
    nanti(700, () => {
      if (!FILTER[kf].f(it.asli)) {
        ubah(it.id, { pos: 'buang' }); setAktif('buang');
        setPesan({ en: `The filter closure returns \`false\` for ${it.asli}: the value is thrown away, and filter pulls the next one right away.`, id: `Closure filter mengembalikan \`false\` untuk ${it.asli}: nilai dibuang, lalu filter langsung menarik nilai berikutnya.`, mood: 'sedih' });
        nanti(500, () => { setSibuk(false); setAktif(null); });
        return;
      }
      ubah(it.id, { pos: 'map' }); setAktif('map');
      setPesan({ en: `${it.asli} passes the filter and enters \`map\`.`, id: `${it.asli} lolos filter dan masuk \`map\`.`, mood: 'senang' });
      nanti(600, () => {
        const v = MAP[km].f(it.asli);
        ubah(it.id, { nilai: v });
        nanti(500, () => {
          ubah(it.id, { pos: 'hasil' }); setAktif('hasil');
          setPesan({ en: `\`map\` turns ${it.asli} → ${v}, and the consumer receives it. One value travels through the **whole** chain before the next one is pulled.`, id: `\`map\` mengubah ${it.asli} → ${v}, lalu consumer menerimanya. Satu nilai melewati **seluruh** rantai sebelum nilai berikutnya ditarik.`, mood: 'bangga' });
          nanti(500, () => { setSibuk(false); setAktif(null); });
        });
      });
    });
  };
  useEffect(() => {
    if (!auto || sibuk) return;
    if (selesai || ku === 'tanpa') { setAuto(false); if (selesai) tarik(); return; }
    const x = setTimeout(tarik, 250);
    return () => clearTimeout(x);
  }, [auto, sibuk, selesai]); // eslint-disable-line react-hooks/exhaustive-deps

  const kode = `let ${p('hasil', 'result')} = (1..=8)\n    ${FILTER[kf].kode}\n    ${MAP[km].kode}\n    ${ku === 'tanpa' ? p(UJUNG[ku], '; // no consumer yet') : UJUNG[ku]}`;
  const total = hasil.reduce((a, b) => a + b.nilai, 0);
  const adegan = useMemo<S>(() => {
    const a: Aktor[] = [], di = items.find((x) => x.pos === 'filter'), buang = items.filter((x) => x.pos === 'buang'), hs = items.filter((x) => x.pos === 'hasil'), kerja = items.some((x) => x.pos === 'map');
    a.push({ id: 'rak', buat: () => nampan(38, 0xb8834f), p: [-44, 30, -6], masuk: 'diam', label: { teks: '1..=8', kode: true, warna: '#7a4a1c', bawah: true, y: 0 } }, { id: 'ban', buat: () => ban(78), p: [-14, 0, 6], masuk: 'diam', data: sibuk ? { kerja: [0, 1.6] } : {} });
    a.push({ id: 'filter', rupa: `${kf}-${di ? FILTER[kf].f(di.asli) : aktif === 'buang' ? false : kerja ? true : null}`, buat: () => pos(isiClosure(FILTER[kf].kode), di ? FILTER[kf].f(di.asli) : aktif === 'buang' ? false : kerja ? true : null, 30, 24), p: [-8, 0, -7], masuk: 'diam' }, { id: 'map', rupa: km, buat: () => mesinCetak(isiClosure(MAP[km].kode)), p: [19, 0, -7], k: 0.72, masuk: 'diam', data: kerja ? { kerja: [0.1, 1] } : {} });
    items.forEach((it) => { const jadi = it.nilai !== it.asli, r = it.asli - 1, letak: Aktor['p'] = it.pos === 'sumber' ? [-58 + (r % 4) * 9.2, r < 4 ? 42 : 33, -6] : it.pos === 'filter' ? [-8, 6, 7] : it.pos === 'map' ? [19, 5, 8] : it.pos === 'buang' ? [-54 + buang.indexOf(it) * 8, 0, 22] : [-4 + hs.indexOf(it) * 11, 0, 24]; a.push({ id: `i${it.id}`, rupa: `${it.nilai}-${it.pos === 'buang'}-${jadi}`, buat: () => nilai(String(it.nilai), it.pos === 'buang' ? 'abu' : jadi ? 'khusus' : 'int', { t: 8, huruf: 4.6 }), p: letak, k: it.pos === 'buang' ? 0.7 : 0.95, masuk: 'jatuh', h: 8 }); });
    a.push({ id: 'ujung', rupa: ku, buat: () => ubin(ku === 'sum' ? 'sum()' : ku === 'tanpa' ? '?' : ku === 'take' ? 'take(3)' : 'collect()', ku === 'tanpa' ? NADA.abu : NADA.hijau, { l: 24, t: 9, huruf: 4.4 }), p: [44, 36, -6], masuk: 'diam', label: hs.length ? { teks: ku === 'sum' ? `= ${total}` : `[${hs.map((x) => x.nilai).join(', ')}]`, kode: true, warna: '#16603a', bawah: true, y: 0 } : undefined });
    return { tema: 'pantai', kam: { x: 0, y: 23, j: 142 }, aktor: a, bara: [57, 0, 12, -0.5] };
  }, [items, kf, km, ku, sibuk, aktif, total]);
  return (
    <PanggungBebas voxel={PotretVoxel} judul={p('Iterator: jalur sortir yang malas', 'Iterators: a lazy sorting line')} karakter={{ kata: p(pesan.id, pesan.en), mood: pesan.mood }}
      kontrol={
        <div className="flex flex-col gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5"><span className="w-14 font-bold text-stone-400">filter</span>{(Object.keys(FILTER) as KF[]).map((k) => <TombolPanggung key={k} aktif={k === kf} onClick={() => setKf(k)}><span translate="no">{FILTER[k].kode.replace('.filter', '')}</span></TombolPanggung>)}</div>
          <div className="flex flex-wrap items-center gap-1.5"><span className="w-14 font-bold text-stone-400">map</span>{(Object.keys(MAP) as KM[]).map((k) => <TombolPanggung key={k} aktif={k === km} onClick={() => setKm(k)}><span translate="no">{MAP[k].kode.replace('.map', '')}</span></TombolPanggung>)}</div>
          <div className="flex flex-wrap items-center gap-1.5"><span className="w-14 font-bold text-stone-400">{p('ujung', 'end')}</span>{(Object.keys(UJUNG) as KU[]).map((k) => <TombolPanggung key={k} aktif={k === ku} onClick={() => setKu(k)}><span translate="no">{k === 'tanpa' ? p('(tanpa consumer)', '(no consumer)') : UJUNG[k]}</span></TombolPanggung>)}</div>
        </div>
      }>
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <TombolPanggung warna="hijau" onClick={tarik} mati={sibuk} sorot={!items.some((x) => x.pos !== 'sumber') && !sibuk}>next() ▸</TombolPanggung>
          <TombolPanggung onClick={() => setAuto(true)} mati={auto || sibuk}>{p('jalankan semua', 'run all')}</TombolPanggung>
          <TombolPanggung warna="merah" onClick={reset}>reset</TombolPanggung>
        </div>
        <PanggungAdegan adegan={adegan} mood={pesan.mood} />
        <pre translate="no" className="notranslate overflow-x-auto rounded-2xl bg-black/35 p-3 font-mono text-[12.5px] leading-relaxed text-[#eef0f4] ring-1 ring-white/10">{kode.split('\n').map((b, i) => <div key={i}>{warnaiRs(b)}</div>)}</pre>
      </div>
    </PanggungBebas>
  );
}
