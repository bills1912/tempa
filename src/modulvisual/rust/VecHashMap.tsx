/** Visual interaktif: Vec (ptr/len/cap, tumbuh 2× dengan realokasi) dan HashMap (key → hash → bucket, tabrakan). */
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PanggungBebas, TombolPanggung } from '../Panggung';
import { cx } from '../../components/ui';
import { Kode } from './bersama';

type Pesan = { kata: string; mood?: 'senang' | 'kaget' | 'mikir' | 'jelas' | 'bangga' | 'sedih' };

function PanelVec({ bicara }: { bicara: (p: Pesan) => void }) {
  const [isi, setIsi] = useState<number[]>([]);
  const [cap, setCap] = useState(0);
  const [blok, setBlok] = useState(0);
  const [realokasi, setRealokasi] = useState(0);
  const [pindah, setPindah] = useState(false);
  const push = () => {
    const v = (isi.length + 1) * 10;
    if (isi.length < cap) {
      setIsi([...isi, v]);
      bicara({ kata: `\`push(${v})\`: masih ada slot kosong (len ${isi.length} < cap ${cap}), cukup tulis ke slot berikutnya. Cepat, tanpa alokasi baru.`, mood: 'senang' });
      return;
    }
    const baru = cap === 0 ? 4 : cap * 2;
    setPindah(true);
    setTimeout(() => { setPindah(false); setBlok((b) => b + 1); }, 650);
    setCap(baru); setIsi([...isi, v]); setRealokasi((r) => r + (cap === 0 ? 0 : 1));
    bicara(cap === 0
      ? { kata: '`push` pertama: Vec kosong belum punya memori heap. Ia meminta blok untuk **4** element.', mood: 'jelas' }
      : { kata: `Penuh! len = cap = ${cap}. Vec meminta blok baru berkapasitas **${baru}** (2×), **memindahkan** semua element, lalu membebaskan blok lama. Karena kapasitas berlipat, realokasi jarang terjadi (rata-rata push tetap O(1)).`, mood: 'kaget' });
  };
  const pop = () => {
    if (!isi.length) { bicara({ kata: '`pop()` pada Vec kosong mengembalikan `None`, bukan panic.', mood: 'mikir' }); return; }
    const v = isi[isi.length - 1];
    setIsi(isi.slice(0, -1));
    bicara({ kata: `\`pop()\` → \`Some(${v})\`. len turun, tetapi **cap tetap ${cap}**: memori disimpan untuk push berikutnya.`, mood: 'senang' });
  };
  const susut = () => {
    setCap(isi.length); setBlok((b) => b + 1);
    bicara({ kata: `\`shrink_to_fit()\` mengecilkan kapasitas menjadi len (${isi.length}). Berguna bila Vec tidak akan bertambah lagi.`, mood: 'jelas' });
  };
  const w = 46;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <TombolPanggung onClick={push} warna="hijau" sorot={cap === 0 && isi.length === 0}>v.push(…)</TombolPanggung>
        <TombolPanggung onClick={pop}>v.pop()</TombolPanggung>
        <TombolPanggung onClick={susut} mati={cap === isi.length}>v.shrink_to_fit()</TombolPanggung>
        <TombolPanggung onClick={() => { setIsi([]); setCap(0); setRealokasi(0); setBlok((b) => b + 1); bicara({ kata: 'Mulai lagi dengan `Vec::new()`: belum ada alokasi sama sekali.', mood: 'senang' }); }} warna="merah">reset</TombolPanggung>
      </div>
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#161a33] to-[#0b0e1c] p-4 ring-1 ring-white/10">
        <div className="grid gap-4 md:grid-cols-[200px_1fr]">
          <div className="rounded-2xl border-2 border-dashed border-[var(--a-300)]/40 p-3">
            <div className="mb-2 text-[11px] font-black tracking-[0.18em] text-[var(--a-300)]">STACK · v: Vec&lt;i32&gt;</div>
            {[['ptr', cap ? '0x' + (0x5000 + blok * 0x40).toString(16) : 'dangling'], ['len', isi.length], ['cap', cap]].map(([k, val]) => (
              <div key={String(k)} className="mb-1.5 flex items-center justify-between rounded-lg bg-[#5a3a26] px-3 py-1.5 font-mono text-sm" translate="no">
                <span className="text-[#f6efe2]">{k}</span>
                <motion.span key={String(val)} initial={{ scale: 1.6, color: '#fde68a' }} animate={{ scale: 1, color: '#ffd08a' }} className="font-black">{val}</motion.span>
              </div>
            ))}
            <div className="mt-2 text-[11px] text-stone-400">realokasi: <b className="text-white">{realokasi}</b></div>
          </div>
          <div className="relative min-h-[170px] rounded-2xl border-2 border-dashed border-violet-300/40 p-3">
            <div className="mb-3 text-[11px] font-black tracking-[0.18em] text-violet-300">HEAP</div>
            <AnimatePresence mode="popLayout">
              <motion.div key={blok} initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -30, filter: 'blur(4px)' }} transition={{ type: 'spring', stiffness: 95, damping: 18 }}
                className="flex flex-wrap gap-1.5">
                {Array.from({ length: cap }, (_, k) => (
                  <motion.div key={k} layout className={cx('grid place-items-center rounded-lg font-mono text-sm font-black ring-1', k < isi.length ? 'bg-violet-900/70 text-violet-100 ring-violet-300/60' : 'bg-[#15182c] text-stone-600 ring-white/10')} style={{ width: w, height: w }} translate="no">
                    <AnimatePresence>{k < isi.length && <motion.span initial={{ y: pindah ? -50 : -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ type: 'spring', stiffness: 140, damping: 18, delay: pindah ? k * 0.05 : 0 }}>{isi[k]}</motion.span>}</AnimatePresence>
                  </motion.div>
                ))}
                {cap === 0 && <div className="text-xs text-stone-500">belum ada alokasi</div>}
              </motion.div>
            </AnimatePresence>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full bg-violet-400" animate={{ width: cap ? `${(isi.length / cap) * 100}%` : '0%' }} /></div>
            <div className="mt-1 text-[11px] text-stone-400">terisi {isi.length} dari {cap}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

const KUNCI = ['kopi', 'teh', 'garam', 'ikan', 'sawit', 'karet', 'jagung'];
function hash(s: string) {
  let h = 2166136261;
  for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}

function PanelMap({ bicara }: { bicara: (p: Pesan) => void }) {
  const [isi, setIsi] = useState<Record<string, number>>({});
  const [terakhir, setTerakhir] = useState<string | null>(null);
  const B = 4;
  const masukkan = (k: string) => {
    const h = hash(k);
    const b = h % B;
    const ada = k in isi;
    const baru = { ...isi, [k]: (isi[k] ?? 0) + 1 };
    setIsi(baru); setTerakhir(k);
    const tabrakan = !ada && Object.keys(isi).some((x) => hash(x) % B === b);
    bicara({
      kata: ada ? `Key \`"${k}"\` sudah ada di bucket ${b}: \`*stok.entry("${k}").or_insert(0) += 1\` cukup menaikkan nilainya menjadi ${baru[k]}.`
        : `\`"${k}"\` → hash ${h} → ${h} % ${B} = bucket **${b}**.${tabrakan ? ' Bucket ini sudah berisi key lain (*tabrakan*): keduanya tetap tersimpan, dibedakan dengan membandingkan key.' : ' Lokasi dihitung langsung, tanpa menelusuri seluruh isi: rata-rata O(1).'}`,
      mood: tabrakan ? 'kaget' : 'senang',
    });
  };
  const buckets = Array.from({ length: B }, (_, b) => Object.keys(isi).filter((k) => hash(k) % B === b));
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-stone-400">insert:</span>
        {KUNCI.map((k, n) => <TombolPanggung key={k} onClick={() => masukkan(k)} aktif={k === terakhir} sorot={n === 0 && !Object.keys(isi).length}>"{k}"</TombolPanggung>)}
        <TombolPanggung warna="merah" onClick={() => { setIsi({}); setTerakhir(null); bicara({ kata: 'HashMap kosong lagi.', mood: 'senang' }); }}>clear</TombolPanggung>
      </div>
      <div className="relative rounded-3xl bg-gradient-to-b from-[#161a33] to-[#0b0e1c] p-4 ring-1 ring-white/10">
        <AnimatePresence mode="wait">
          {terakhir && (
            <motion.div key={terakhir + JSON.stringify(isi)} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="mb-4 flex flex-wrap items-center gap-2 font-mono text-xs" translate="no">
              <span className="rounded-lg bg-amber-500/20 px-2 py-1 text-amber-200 ring-1 ring-amber-400/40">"{terakhir}"</span>
              <motion.span animate={{ rotate: [0, 360] }} transition={{ duration: 0.8 }} className="grid size-8 place-items-center rounded-full bg-violet-500/30 text-violet-200 ring-1 ring-violet-300/50">#</motion.span>
              <span className="text-stone-400">hash =</span><span className="text-violet-200">{hash(terakhir)}</span>
              <span className="text-stone-400">% {B} =</span><span className="rounded-md bg-[var(--a-300)] px-2 py-0.5 font-black text-[#14101f]">bucket {hash(terakhir) % B}</span>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {buckets.map((ks, b) => (
            <div key={b} className={cx('min-h-[120px] rounded-2xl border-2 p-2', terakhir && hash(terakhir) % B === b ? 'border-[var(--a-300)] bg-[var(--a-500)]/10' : 'border-white/10 bg-white/[0.03]')}>
              <div className="mb-2 font-mono text-[11px] font-black text-stone-400">bucket {b}</div>
              <div className="space-y-1.5">
                <AnimatePresence>
                  {ks.map((k) => (
                    <motion.div key={k} layout initial={{ opacity: 0, scale: 0.5, y: -20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center justify-between rounded-lg bg-[#5a3a26] px-2 py-1 font-mono text-xs" translate="no">
                      <span className="text-[#f6efe2]">"{k}"</span>
                      <motion.span key={isi[k]} initial={{ scale: 1.8 }} animate={{ scale: 1 }} className="font-black text-[#ffd08a]">{isi[k]}</motion.span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[11px] text-stone-500">Hash di sini disederhanakan (FNV). HashMap Rust memakai SipHash dengan seed acak per program agar tahan serangan, sehingga urutan iterasi HashMap tidak bisa diandalkan.</p>
      </div>
    </div>
  );
}

export default function VecHashMap({ skenario }: { skenario?: string }) {
  const [tab, setTab] = useState(skenario === 'map' ? 'map' : 'vec');
  const [pesan, setPesan] = useState<Pesan>({ kata: skenario === 'map' ? 'Tekan salah satu key untuk memasukkannya ke `HashMap<&str, u32>` dan lihat bagaimana bucket-nya dihitung.' : 'Tekan `v.push(…)` berkali-kali. Perhatikan `len` dan `cap`, terutama saat Vec penuh.', mood: 'senang' });
  return (
    <PanggungBebas judul="Koleksi di heap: Vec yang tumbuh & HashMap ber-bucket" karakter={pesan}
      kontrol={<div className="flex gap-2"><TombolPanggung aktif={tab === 'vec'} onClick={() => { setTab('vec'); setPesan({ kata: 'Tekan `v.push(…)` berkali-kali. Perhatikan `len` dan `cap`.', mood: 'senang' }); }}>Vec&lt;i32&gt;</TombolPanggung><TombolPanggung aktif={tab === 'map'} onClick={() => { setTab('map'); setPesan({ kata: 'Tekan salah satu key untuk memasukkannya ke HashMap.', mood: 'senang' }); }}>HashMap</TombolPanggung>{tab === 'vec' ? <Kode className="self-center">let mut v = Vec::new();</Kode> : <Kode className="self-center">let mut stok = HashMap::new();</Kode>}</div>}>
      {tab === 'vec' ? <PanelVec bicara={setPesan} /> : <PanelMap bicara={setPesan} />}
    </PanggungBebas>
  );
}
