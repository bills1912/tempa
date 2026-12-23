/** Visual voxel interaktif: Vec (ptr/len/cap di stack, sel di heap yang pindah saat penuh) dan HashMap (key → hash → bucket). */
import { useMemo, useState } from 'react';
import { PanggungBebas, TombolPanggung } from '../Panggung';
import type { Mood } from '../Karakter';
import type { Aktor } from '../voxel/mesin';
import { NADA, ubin } from '../voxel/benda';
import { papanKartu } from '../voxel/susun';
import { PanggungAdegan, PotretVoxel, usePilih, type S } from '../voxel/Voxel';

type Pesan = { id: string; en: string; mood?: Mood };
const MAKS = 32;
function PanelVec({ bicara, mood }: { bicara: (p: Pesan) => void; mood?: Mood }) {
  const p = usePilih(), [isi, setIsi] = useState<number[]>([]), [cap, setCap] = useState(0), [blok, setBlok] = useState(0), [re, setRe] = useState(0);
  const push = () => {
    const v = (isi.length + 1) * 10, len = isi.length;
    setIsi([...isi, v]);
    if (len < cap) { bicara({ id: `\`push(${v})\`: masih ada slot kosong (len ${len} < cap ${cap}), cukup tulis ke slot berikutnya. Cepat, tanpa alokasi baru.`, en: `\`push(${v})\`: there is still an empty slot (len ${len} < cap ${cap}), so just write to the next one. Fast, with no new allocation.` }); return; }
    const baru = cap === 0 ? 4 : cap * 2; setCap(baru); setBlok(blok + 1); setRe(re + (cap ? 1 : 0));
    bicara(cap === 0 ? { id: '`push` pertama: Vec kosong belum punya memori heap. Ia meminta blok untuk **4** element.', en: 'The first `push`: an empty Vec has no heap memory yet. It asks for a block for **4** elements.', mood: 'jelas' }
      : { id: `Penuh! len = cap = ${cap}. Vec meminta blok baru berkapasitas **${baru}** (2×), **memindahkan** semua element, lalu membebaskan blok lama. Karena kapasitas berlipat, realokasi jarang terjadi (rata-rata push tetap O(1)).`, en: `Full! len = cap = ${cap}. The Vec asks for a new block with a capacity of **${baru}** (2×), **moves** all the elements, then frees the old block. Because the capacity doubles, reallocation is rare (on average a push is still O(1)).`, mood: 'kaget' });
  };
  const pop = () => { if (!isi.length) { bicara({ id: '`pop()` pada Vec kosong mengembalikan `None`, bukan panic.', en: '`pop()` on an empty Vec returns `None`, not a panic.', mood: 'mikir' }); return; } setIsi(isi.slice(0, -1)); bicara({ id: `\`pop()\` → \`Some(${isi[isi.length - 1]})\`. len turun, tetapi **cap tetap ${cap}**: memori disimpan untuk push berikutnya.`, en: `\`pop()\` → \`Some(${isi[isi.length - 1]})\`. len goes down, but **cap stays ${cap}**: the memory is kept for the next push.` }); };
  const susut = () => { setCap(isi.length); setBlok(blok + 1); bicara({ id: `\`shrink_to_fit()\` mengecilkan kapasitas menjadi len (${isi.length}). Berguna bila Vec tidak akan bertambah lagi.`, en: `\`shrink_to_fit()\` reduces the capacity to len (${isi.length}). Useful when the Vec won't grow any more.`, mood: 'jelas' }); };
  const adegan = useMemo<S>(() => {
    const a: Aktor[] = [], x0 = -11 + (blok % 2) * 3, baris = Math.max(1, Math.ceil(cap / 8)), y = (k: number) => 5 + (baris - 1 - (k >> 3)) * 9.4;
    a.push(papanKartu('v', [-46, 14, 0], { l: 30, judul: 'v: Vec<i32>', warna: NADA.jingga, huruf: 5, baris: [`ptr ${cap ? `0x${(0x5000 + blok * 0x40).toString(16)}` : '-'}`, `len ${isi.length}`, `cap ${cap}`] }, { masuk: 'diam', label: { teks: 'stack', warna: '#1a2045' } }));
    if (cap) a.push({ id: `alas${blok}`, buat: () => ubin('', 0x5d3bb0, { l: Math.min(8, cap) * 8 + 4, t: 4, d: 14 }), p: [x0 + (Math.min(8, cap) * 7.8) / 2 - 3.9, 0, 0], masuk: 'jatuh', label: { teks: `heap: ${isi.length} / ${cap}`, kode: true, warna: '#5d3bb0', bawah: true, y: 0 } });
    for (let k = 0; k < cap; k++) { const q: Aktor['p'] = [x0 + (k % 8) * 7.8, y(k), 0]; if (k >= isi.length) a.push({ id: `k${blok}-${k}`, buat: () => ubin('', 0xc3cbe6, { l: 7, t: 7, d: 3 }), p: [q[0], q[1], -2], masuk: 'muncul', tunda: 0.2 }); }
    isi.forEach((v, k) => a.push({ id: `e${k}`, rupa: `${v}`, buat: () => ubin(String(v), NADA.ungu, { l: 7, t: 8, huruf: v > 99 ? 3.2 : 4, d: 7 }), p: [x0 + (k % 8) * 7.8, y(k), 0], masuk: 'jatuh', h: 12, tunda: cap ? 0.02 * k : 0 }));
    return { tema: 'salju', kam: { x: 0, y: 24, j: 140 }, aktor: a, bara: [58, 0, 14, -0.5], ket: p(`realokasi: ${re}`, `reallocations: ${re}`) };
  }, [isi, cap, blok, re, p(`a`, `b`)]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <TombolPanggung onClick={push} warna="hijau" mati={isi.length >= MAKS} sorot={cap === 0 && isi.length === 0}>v.push(…)</TombolPanggung><TombolPanggung onClick={pop}>v.pop()</TombolPanggung><TombolPanggung onClick={susut} mati={cap === isi.length}>v.shrink_to_fit()</TombolPanggung>
        <TombolPanggung warna="merah" onClick={() => { setIsi([]); setCap(0); setRe(0); bicara({ id: 'Mulai lagi dengan `Vec::new()`: belum ada alokasi sama sekali.', en: 'Starting again with `Vec::new()`: no allocation at all yet.' }); }}>reset</TombolPanggung>
      </div>
      <PanggungAdegan adegan={adegan} mood={mood} />
    </div>
  );
}

const KUNCI = [['kopi', 'coffee'], ['teh', 'tea'], ['garam', 'salt'], ['ikan', 'fish'], ['sawit', 'palm'], ['karet', 'rubber'], ['jagung', 'corn']] as const, B = 4;
function hash(s: string) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
function PanelMap({ bicara, mood }: { bicara: (p: Pesan) => void; mood?: Mood }) {
  const p = usePilih(), en = p('id', 'en') === 'en', [isi, setIsi] = useState<Record<string, number>>({}), [akhir, setAkhir] = useState<string | null>(null);
  const nm = (k: string) => (en ? KUNCI.find((q) => q[0] === k)![1] : k), H = (k: string) => hash(nm(k));
  const masukkan = (k: string) => {
    const pesan = (q: string, i: boolean) => { const h = hash(q), b = h % B, nama = (x: string) => (i ? KUNCI.find((z) => z[0] === x)![1] : x), ada = k in isi, n = (isi[k] ?? 0) + 1, tab = !ada && Object.keys(isi).some((x) => hash(nama(x)) % B === b);
      return i ? (ada ? `The key \`"${q}"\` is already in bucket ${b}: \`*stock.entry("${q}").or_insert(0) += 1\` just raises its value to ${n}.` : `\`"${q}"\` → hash ${h} → ${h} % ${B} = bucket **${b}**.${tab ? ' This bucket already holds another key (a *collision*): both are kept, and told apart by comparing the keys.' : ' The location is calculated directly, without searching through everything: O(1) on average.'}`)
        : ada ? `Key \`"${q}"\` sudah ada di bucket ${b}: \`*stok.entry("${q}").or_insert(0) += 1\` cukup menaikkan nilainya menjadi ${n}.` : `\`"${q}"\` → hash ${h} → ${h} % ${B} = bucket **${b}**.${tab ? ' Bucket ini sudah berisi key lain (*tabrakan*): keduanya tetap tersimpan, dibedakan dengan membandingkan key.' : ' Lokasi dihitung langsung, tanpa menelusuri seluruh isi: rata-rata O(1).'}`; };
    setIsi({ ...isi, [k]: (isi[k] ?? 0) + 1 }); setAkhir(k); bicara({ id: pesan(k, false), en: pesan(KUNCI.find((q) => q[0] === k)![1], true), mood: k in isi ? 'senang' : 'jelas' });
  };
  const adegan = useMemo<S>(() => {
    const a: Aktor[] = [], x = (b: number) => -48 + b * 25.5, tinggi = [0, 0, 0, 0], sorot = akhir ? H(akhir) % B : -1;
    for (let b = 0; b < B; b++) a.push({ id: `b${b}`, rupa: `${b === sorot}`, buat: () => ubin(`bucket ${b}`, b === sorot ? NADA.jingga : NADA.tinta, { l: 24, t: 7, huruf: 4, d: 14 }), p: [x(b), 0, 0], masuk: 'diam' });
    Object.keys(isi).forEach((k) => { const b = H(k) % B, y = 7 + tinggi[b]!++ * 9.2; a.push({ id: `k-${k}`, rupa: `${isi[k]}-${k === akhir}`, buat: () => ubin(`"${nm(k)}": ${isi[k]}`, k === akhir ? NADA.kuning : NADA.toska, { l: 23, t: 8, huruf: 3.6, d: 9 }), p: [x(b), y, 0], masuk: [-10, 52, 6], h: 4 }); });
    return { tema: 'gugur', kam: { x: 0, y: 24, j: 140 }, aktor: a, bara: [57, 0, 14, -0.5], ket: akhir ? `hash("${nm(akhir)}") % ${B} = ${sorot}` : undefined };
  }, [isi, akhir, en]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-xs text-stone-400">insert:</span>
        {KUNCI.map(([k], n) => <TombolPanggung key={k} onClick={() => masukkan(k)} aktif={k === akhir} sorot={n === 0 && !Object.keys(isi).length}><span translate="no">"{nm(k)}"</span></TombolPanggung>)}
        <TombolPanggung warna="merah" onClick={() => { setIsi({}); setAkhir(null); bicara({ id: 'HashMap kosong lagi.', en: 'The HashMap is empty again.' }); }}>clear</TombolPanggung>
      </div>
      <PanggungAdegan adegan={adegan} mood={mood} />
      <p className="text-[11px] text-stone-400">{p('Hash di sini disederhanakan (FNV). HashMap Rust memakai SipHash dengan seed acak per program agar tahan serangan, sehingga urutan iterasi HashMap tidak bisa diandalkan.', 'The hash here is simplified (FNV). Rust\'s HashMap uses SipHash with a random seed per program to resist attacks, so you can\'t rely on its iteration order.')}</p>
    </div>
  );
}
const AJAK: Record<'vec' | 'map', Pesan> = {
  vec: { id: 'Tekan `v.push(…)` berkali-kali. Perhatikan `len` dan `cap`, terutama saat Vec penuh.', en: 'Press `v.push(…)` again and again. Watch `len` and `cap`, especially when the Vec is full.' },
  map: { id: 'Tekan salah satu key untuk memasukkannya ke `HashMap<&str, u32>` dan lihat bagaimana bucket-nya dihitung.', en: 'Press a key to put it into the `HashMap<&str, u32>` and see how its bucket is calculated.' },
};
export default function VecHashMap({ skenario }: { skenario?: string }) {
  const p = usePilih(), [tab, setTab] = useState<'vec' | 'map'>(skenario === 'map' ? 'map' : 'vec'), [pesan, setPesan] = useState<Pesan>(AJAK[tab]);
  const pilih = (t: 'vec' | 'map') => { setTab(t); setPesan(AJAK[t]); };
  return (
    <PanggungBebas voxel={PotretVoxel} judul={p('Koleksi di heap: Vec dan HashMap', 'Collections on the heap: Vec and HashMap')} karakter={{ kata: p(pesan.id, pesan.en), mood: pesan.mood }}
      kontrol={<div className="flex flex-wrap gap-2"><TombolPanggung aktif={tab === 'vec'} onClick={() => pilih('vec')}>Vec&lt;i32&gt;</TombolPanggung><TombolPanggung aktif={tab === 'map'} onClick={() => pilih('map')}>HashMap</TombolPanggung><code translate="no" className="notranslate self-center rounded-md bg-black/40 px-1.5 py-0.5 font-mono text-[11px] text-[#ffd08a] ring-1 ring-white/10">{tab === 'vec' ? 'let mut v = Vec::new();' : p('let mut stok = HashMap::new();', 'let mut stock = HashMap::new();')}</code></div>}>
      {tab === 'vec' ? <PanelVec bicara={setPesan} mood={pesan.mood} /> : <PanelMap bicara={setPesan} mood={pesan.mood} />}
    </PanggungBebas>
  );
}
