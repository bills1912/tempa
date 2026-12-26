/** Lapisan terjemahan tingkat DOM: saat bahasa English, SEMUA teks yang tampil (teks node + atribut title,
 * placeholder, aria-label, alt) diterjemahkan, apa pun asalnya (template string, pesan runner, konstanta).
 * Urutan: kamus antarmuka (instan) → cache terjemahan → Translator API Chrome (async, lalu disimpan).
 * Hanya `nodeValue`/atribut yang diganti (struktur DOM milik React tidak disentuh); teks asli disimpan dan
 * dipulihkan saat kembali ke Indonesia. Kode, editor, output program, dan elemen `translate="no"` dilewati. */
import { KAMUS_EN, POLA_EN } from './kamus-en';
import { cacheSinkron, didukung, sudahEnglish, terjemahkan } from './terjemahKonten';

const NILAI_KAMUS = new Set(Object.values(KAMUS_EN));
const LEWATI = 'code,pre,kbd,samp,textarea,input,script,style,noscript,[translate="no"],.notranslate,.cm-editor,[contenteditable="true"],[data-konten]';
const ATRIBUT = ['title', 'placeholder', 'aria-label', 'alt'] as const;

type Catatan = { asli: string; dipasang: string };
const teksNode = new WeakMap<Text, Catatan>();
const atributEl = new WeakMap<Element, Map<string, Catatan>>();
const dilacak = new Set<WeakRef<Text>>();
const elDilacak = new Set<WeakRef<Element>>();
const gagal = new Set<string>();

let aktif = false;
let pengamat: MutationObserver | null = null;

function perlu(teks: string): boolean {
  const t = teks.trim();
  if (t.length < 2 || !/[A-Za-zÀ-ž]{2}/.test(t)) return false;
  if (NILAI_KAMUS.has(t) || sudahEnglish(t)) return false;
  return true;
}

function dilewati(el: Element | null): boolean {
  return !el || !!el.closest(LEWATI);
}

const POLA = POLA_EN.map(([id, en]) => ({
  re: new RegExp('^' + id.split('{x}').map((b) => b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)') + '$', 's'),
  en,
}));
for (const [, en] of POLA_EN) NILAI_KAMUS.add(en);

function bagianPerlu(x: string) {
  return /[A-Za-zÀ-ž]{3}/.test(x) && !NILAI_KAMUS.has(x.trim()) && !sudahEnglish(x.trim());
}

/** Terjemahan sinkron bila sudah diketahui; null bila harus menunggu. */
function cepat(t: string): string | null {
  const k = KAMUS_EN[t];
  if (k !== undefined) return k;
  const c = cacheSinkron(t);
  if (c !== undefined) return c;
  for (const { re, en } of POLA) {
    const m = re.exec(t);
    if (!m) continue;
    const isi = m.slice(1).map((x) => (bagianPerlu(x) ? (KAMUS_EN[x.trim()] ?? cacheSinkron(x.trim()) ?? null) : x));
    if (isi.some((x) => x === null) && didukung()) return null;
    return en.replace(/\{(\d+)\}/g, (_, n) => isi[Number(n) - 1] ?? m[Number(n)]);
  }
  return null;
}

function bungkusSpasi(asli: string, inti: string, hasil: string) {
  const i = asli.indexOf(inti);
  return asli.slice(0, i) + hasil + asli.slice(i + inti.length);
}

/** Satu kata (nama, merek, singkatan) hanya lewat kamus; mesin penerjemah suka mengubah nama orang/tempat. */
function layakMesin(t: string) {
  return /\s/.test(t) && /[a-zà-ž]{3}/.test(t);
}

function minta(inti: string, pasang: (hasil: string) => void) {
  if (gagal.has(inti) || !didukung() || !layakMesin(inti)) return;
  void terjemahkan(inti).then((h) => {
    if (h === inti) { gagal.add(inti); return; }
    if (aktif) pasang(h);
  });
}

function prosesTeks(n: Text) {
  const nilai = n.nodeValue ?? '';
  const cat = teksNode.get(n);
  if (cat && nilai === cat.dipasang && cat.dipasang !== cat.asli) return;
  const asli = nilai;
  const inti = asli.trim();
  if (!perlu(inti) || dilewati(n.parentElement)) return;
  const c = cepat(inti);
  const pasang = (hasil: string) => {
    if ((n.nodeValue ?? '') !== asli && n.nodeValue !== teksNode.get(n)?.dipasang) return;
    const jadi = bungkusSpasi(asli, inti, hasil);
    teksNode.set(n, { asli, dipasang: jadi });
    if (n.nodeValue !== jadi) n.nodeValue = jadi;
  };
  if (!cat) dilacak.add(new WeakRef(n));
  teksNode.set(n, { asli, dipasang: asli });
  if (c !== null) pasang(c);
  else minta(inti, pasang);
}

function prosesAtribut(el: Element, nama: string) {
  const nilai = el.getAttribute(nama);
  if (nilai == null) return;
  let peta = atributEl.get(el);
  const cat = peta?.get(nama);
  if (cat && nilai === cat.dipasang && cat.dipasang !== cat.asli) return;
  const inti = nilai.trim();
  if (!perlu(inti)) return;
  if (el.closest('[translate="no"],.notranslate,.cm-editor,code,pre')) return;
  if (!peta) { peta = new Map(); atributEl.set(el, peta); elDilacak.add(new WeakRef(el)); }
  peta.set(nama, { asli: nilai, dipasang: nilai });
  const pasang = (hasil: string) => {
    if (el.getAttribute(nama) !== nilai) return;
    peta!.set(nama, { asli: nilai, dipasang: hasil });
    if (hasil !== nilai) el.setAttribute(nama, hasil);
  };
  const c = cepat(inti);
  if (c !== null) pasang(c);
  else minta(inti, pasang);
}

function jelajahi(akar: Node) {
  if (akar.nodeType === Node.TEXT_NODE) { prosesTeks(akar as Text); return; }
  if (!(akar instanceof Element)) return;
  if (akar.matches('input,textarea')) { for (const a of ATRIBUT) if (akar.hasAttribute(a)) prosesAtribut(akar, a); return; }
  if (akar.matches(LEWATI)) return;
  akar.querySelectorAll('input[placeholder],textarea[placeholder],input[title],input[aria-label]').forEach((el) => {
    for (const a of ATRIBUT) if (el.hasAttribute(a)) prosesAtribut(el, a);
  });
  for (const a of ATRIBUT) if (akar.hasAttribute(a)) prosesAtribut(akar, a);
  const jalan = document.createTreeWalker(akar, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: (n) => (n instanceof Element && n.matches(LEWATI) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  let n = jalan.nextNode();
  while (n) {
    if (n.nodeType === Node.TEXT_NODE) prosesTeks(n as Text);
    else for (const a of ATRIBUT) if ((n as Element).hasAttribute(a)) prosesAtribut(n as Element, a);
    n = jalan.nextNode();
  }
}

function pulihkan() {
  for (const r of dilacak) {
    const n = r.deref();
    if (!n) { dilacak.delete(r); continue; }
    const cat = teksNode.get(n);
    if (cat && n.nodeValue === cat.dipasang && cat.dipasang !== cat.asli) n.nodeValue = cat.asli;
    teksNode.delete(n);
  }
  dilacak.clear();
  for (const r of elDilacak) {
    const el = r.deref();
    if (!el) continue;
    for (const [nama, cat] of atributEl.get(el) ?? []) if (el.getAttribute(nama) === cat.dipasang) el.setAttribute(nama, cat.asli);
    atributEl.delete(el);
  }
  elDilacak.clear();
}

/** Nyalakan / matikan lapisan terjemahan DOM sesuai bahasa. */
export function terapkanBahasaDom(bahasa: 'id' | 'en') {
  if (bahasa === 'en') {
    if (aktif) return;
    aktif = true;
    jelajahi(document.body);
    pengamat = new MutationObserver((daftar) => {
      for (const m of daftar) {
        if (m.type === 'characterData') prosesTeks(m.target as Text);
        else if (m.type === 'attributes' && m.attributeName) prosesAtribut(m.target as Element, m.attributeName);
        else m.addedNodes.forEach((x) => jelajahi(x));
      }
    });
    pengamat.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATRIBUT] });
    if (typeof document !== 'undefined') document.title = cepat(document.title.trim()) ?? document.title;
  } else {
    if (!aktif) return;
    aktif = false;
    pengamat?.disconnect();
    pengamat = null;
    pulihkan();
  }
}

/** Jelajahi ulang halaman (dipanggil saat penerjemah baru siap). */
export function segarkanDom() {
  if (aktif) { gagal.clear(); jelajahi(document.body); }
}
