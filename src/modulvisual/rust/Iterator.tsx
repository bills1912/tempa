/** Visual interaktif: iterator sebagai ban berjalan yang MALAS. Setiap `next()` menarik satu nilai melewati
 * filter → map → consumer. Tanpa consumer tidak ada yang bergerak; `take(3)` berhenti lebih awal. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { PanggungBebas, TombolPanggung } from '../Panggung';
import { cx } from '../../components/ui';
import { warnaiRs } from '../../lib/sorot';

type Pos = 'sumber' | 'filter' | 'buang' | 'map' | 'hasil';
type Item = { id: number; asli: number; nilai: number; pos: Pos };
const FILTER = { genap: { kode: '.filter(|x| x % 2 == 0)', f: (x: number) => x % 2 === 0 }, ganjil: { kode: '.filter(|x| x % 2 == 1)', f: (x: number) => x % 2 === 1 }, besar: { kode: '.filter(|x| *x > 3)', f: (x: number) => x > 3 } };
const MAP = { kuadrat: { kode: '.map(|x| x * x)', f: (x: number) => x * x }, kali10: { kode: '.map(|x| x * 10)', f: (x: number) => x * 10 }, tambah1: { kode: '.map(|x| x + 1)', f: (x: number) => x + 1 } };
const UJUNG = { sum: '.sum::<i32>()', collect: '.collect::<Vec<_>>()', take: '.take(3).collect::<Vec<_>>()', tanpa: '; // belum ada consumer' };
type KF = keyof typeof FILTER; type KM = keyof typeof MAP; type KU = keyof typeof UJUNG;

function Token({ it }: { it: Item }) {
  return (
    <motion.div layoutId={`it-${it.id}`} layout transition={{ type: 'spring', stiffness: 95, damping: 22 }}
      className={cx('grid size-10 shrink-0 place-items-center rounded-full font-mono text-sm font-black shadow-lg ring-2 sm:size-11',
        it.pos === 'buang' ? 'bg-stone-600 text-stone-300 ring-stone-500 opacity-60' : it.nilai !== it.asli ? 'bg-emerald-300 text-emerald-950 ring-emerald-100' : 'bg-[#ffd08a] text-[#2a1a0c] ring-white/50')}
      translate="no">
      <motion.span key={it.nilai} initial={{ scale: 1.8, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}>{it.nilai}</motion.span>
    </motion.div>
  );
}

function Stasiun({ judul, kode, items, aktif, warna, children }: { judul: string; kode: string; items: Item[]; aktif?: boolean; warna: string; children?: ReactNode }) {
  return (
    <div className={cx('relative flex min-h-[112px] flex-col rounded-2xl border-2 p-2 transition-colors', aktif ? 'bg-white/[0.06]' : 'bg-white/[0.02]')} style={{ borderColor: aktif ? warna : 'rgba(255,255,255,.1)' }}>
      <div className="mb-1 text-[10.5px] font-black uppercase tracking-wider" style={{ color: warna }}>{judul}</div>
      <code translate="no" className="notranslate mb-2 block truncate font-mono text-[11px] text-stone-300">{kode}</code>
      <div className="flex flex-1 flex-wrap content-start gap-1.5">{items.map((it) => <Token key={it.id} it={it} />)}{children}</div>
    </div>
  );
}

export default function Iterator() {
  const [kf, setKf] = useState<KF>('genap');
  const [km, setKm] = useState<KM>('kuadrat');
  const [ku, setKu] = useState<KU>('sum');
  const awal = useMemo(() => Array.from({ length: 8 }, (_, i) => ({ id: i, asli: i + 1, nilai: i + 1, pos: 'sumber' as Pos })), []);
  const [items, setItems] = useState<Item[]>(awal);
  const [sibuk, setSibuk] = useState(false);
  const [aktif, setAktif] = useState<Pos | null>(null);
  const [auto, setAuto] = useState(false);
  const [pesan, setPesan] = useState({ kata: 'Iterator di Rust **malas** (*lazy*): `filter` dan `map` hanya resep. Tekan **next()** untuk menarik satu nilai melewati seluruh rantai.', mood: 'senang' as const as 'senang' | 'kaget' | 'mikir' | 'jelas' | 'bangga' | 'sedih' });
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
    if (ku === 'tanpa') { setPesan({ kata: 'Tanpa consumer (`sum`, `collect`, `for`, ...) tidak ada yang memanggil `next()`. Rantai ini tidak mengerjakan apa pun! Compiler bahkan memperingatkan: *iterators are lazy and do nothing unless consumed*.', mood: 'kaget' }); return; }
    if (selesai) { setPesan({ kata: ku === 'take' ? `\`take(3)\` sudah mendapat 3 nilai, jadi ia **berhenti menarik**. Sisa angka di sumber tidak pernah disentuh sama sekali: inilah keuntungan lazy.` : 'Sumber habis: `next()` mengembalikan `None`, consumer selesai.', mood: 'bangga' }); setAuto(false); return; }
    const it = items.find((x) => x.pos === 'sumber');
    if (!it) return;
    setSibuk(true);
    setAktif('filter'); ubah(it.id, { pos: 'filter' });
    setPesan({ kata: `\`next()\` menarik \`${it.asli}\` dari \`1..=8\` ke \`filter\`.`, mood: 'mikir' });
    nanti(700, () => {
      if (!FILTER[kf].f(it.asli)) {
        ubah(it.id, { pos: 'buang' }); setAktif('buang');
        setPesan({ kata: `Closure filter mengembalikan \`false\` untuk ${it.asli}: nilai dibuang, lalu filter langsung menarik nilai berikutnya.`, mood: 'sedih' });
        nanti(500, () => { setSibuk(false); setAktif(null); });
        return;
      }
      ubah(it.id, { pos: 'map' }); setAktif('map');
      setPesan({ kata: `${it.asli} lolos filter dan masuk \`map\`.`, mood: 'senang' });
      nanti(600, () => {
        const v = MAP[km].f(it.asli);
        ubah(it.id, { nilai: v });
        nanti(500, () => {
          ubah(it.id, { pos: 'hasil' }); setAktif('hasil');
          setPesan({ kata: `\`map\` mengubah ${it.asli} → ${v}, lalu consumer menerimanya. Satu nilai melewati **seluruh** rantai sebelum nilai berikutnya ditarik.`, mood: 'bangga' });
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

  const kode = `let hasil = (1..=8)\n    ${FILTER[kf].kode}\n    ${MAP[km].kode}\n    ${UJUNG[ku]}`;
  const total = hasil.reduce((a, b) => a + b.nilai, 0);
  return (
    <PanggungBebas judul="Iterator: ban berjalan yang malas" karakter={pesan}
      kontrol={
        <div className="flex flex-col gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5"><span className="w-14 font-bold text-stone-400">filter</span>{(Object.keys(FILTER) as KF[]).map((k) => <TombolPanggung key={k} aktif={k === kf} onClick={() => setKf(k)}><span translate="no">{FILTER[k].kode.replace('.filter', '')}</span></TombolPanggung>)}</div>
          <div className="flex flex-wrap items-center gap-1.5"><span className="w-14 font-bold text-stone-400">map</span>{(Object.keys(MAP) as KM[]).map((k) => <TombolPanggung key={k} aktif={k === km} onClick={() => setKm(k)}><span translate="no">{MAP[k].kode.replace('.map', '')}</span></TombolPanggung>)}</div>
          <div className="flex flex-wrap items-center gap-1.5"><span className="w-14 font-bold text-stone-400">ujung</span>{(Object.keys(UJUNG) as KU[]).map((k) => <TombolPanggung key={k} aktif={k === ku} onClick={() => setKu(k)}><span translate="no">{k === 'tanpa' ? '(tanpa consumer)' : UJUNG[k]}</span></TombolPanggung>)}</div>
        </div>
      }>
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <TombolPanggung warna="hijau" onClick={tarik} mati={sibuk} sorot={!items.some((x) => x.pos !== 'sumber') && !sibuk}>next() ▸</TombolPanggung>
          <TombolPanggung onClick={() => setAuto(true)} mati={auto || sibuk}>jalankan semua</TombolPanggung>
          <TombolPanggung warna="merah" onClick={reset}>reset</TombolPanggung>
        </div>
        <LayoutGroup>
          <div className="grid gap-2 rounded-3xl bg-gradient-to-b from-[#161a33] to-[#0b0e1c] p-3 ring-1 ring-white/10 sm:grid-cols-4">
            <Stasiun judul="sumber" kode="(1..=8)" items={items.filter((x) => x.pos === 'sumber')} warna="#ffd08a" />
            <Stasiun judul="filter" kode={FILTER[kf].kode} items={items.filter((x) => x.pos === 'filter')} aktif={aktif === 'filter' || aktif === 'buang'} warna="#38bdf8">
              {items.some((x) => x.pos === 'buang') && <div className="mt-1 w-full border-t border-dashed border-white/10 pt-1 text-[10px] text-stone-500">dibuang:</div>}
              {items.filter((x) => x.pos === 'buang').map((it) => <Token key={it.id} it={it} />)}
            </Stasiun>
            <Stasiun judul="map" kode={MAP[km].kode} items={items.filter((x) => x.pos === 'map')} aktif={aktif === 'map'} warna="#a78bfa" />
            <Stasiun judul={ku === 'sum' ? 'sum' : ku === 'tanpa' ? 'consumer?' : 'collect'} kode={UJUNG[ku]} items={hasil} aktif={aktif === 'hasil'} warna="#34d399">
              {ku === 'sum' && hasil.length > 0 && <div className="w-full pt-1 font-mono text-sm font-black text-emerald-300" translate="no">= {total}</div>}
              {(ku === 'collect' || ku === 'take') && hasil.length > 0 && <div className="w-full pt-1 font-mono text-[11px] text-emerald-300" translate="no">vec![{hasil.map((x) => x.nilai).join(', ')}]</div>}
            </Stasiun>
          </div>
        </LayoutGroup>
        <pre translate="no" className="notranslate overflow-x-auto rounded-2xl bg-black/35 p-3 font-mono text-[12.5px] leading-relaxed text-[#eef0f4] ring-1 ring-white/10">{kode.split('\n').map((b, i) => <div key={i}>{warnaiRs(b)}</div>)}</pre>
      </div>
    </PanggungBebas>
  );
}
