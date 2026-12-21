/**
 * Komponen tampilan dasar. Ubah gaya di sini, seluruh aplikasi ikut berubah.
 * Semua interaksi memakai pegas (spring) yang sama agar terasa konsisten.
 */
import { forwardRef, useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type RefObject } from 'react';
import { useKunciGulir } from '../lib/kunciGulir';
import { createPortal } from 'react-dom';
import { AnimatePresence, animate, motion, useInView, useMotionValue, useTransform, type HTMLMotionProps } from 'motion/react';
import { Check, ChevronDown, Eye, EyeOff, Loader2, X } from 'lucide-react';
import { inisial, warnaAvatar } from '../lib/format';
import { tx } from '../lib/bahasa';
import { useKonten } from '../lib/terjemahKonten';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export const pegas = { type: 'spring', stiffness: 420, damping: 32 } as const;
export const pegasLembut = { type: 'spring', stiffness: 220, damping: 26 } as const;

/* ---------- Tombol ---------- */
type Varian = 'utama' | 'kedua' | 'hantu' | 'bahaya' | 'lembut' | 'gelap';
const GAYA: Record<Varian, string> = {
  utama: 'bg-gradient-to-b from-aksen-500 to-aksen-600 text-white shadow-aksen hover:from-aksen-500 hover:to-aksen-700',
  kedua: 'bg-permukaan text-stone-700 border border-stone-200 hover:border-stone-300 hover:bg-stone-50',
  hantu: 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
  bahaya: 'bg-rose-600 text-white hover:bg-rose-700',
  lembut: 'bg-aksen-50 text-aksen-700 hover:bg-aksen-100',
  gelap: 'bg-arang-900 text-white hover:bg-arang-800',
};
type PropsTombol = Omit<HTMLMotionProps<'button'>, 'children'> & { varian?: Varian; ikon?: ReactNode; memuat?: boolean; kecil?: boolean; besar?: boolean; children?: ReactNode };
export const Tombol = forwardRef<HTMLButtonElement, PropsTombol>(function Tombol({ varian = 'utama', ikon, memuat, kecil, besar, className, children, disabled, type = 'button', ...rest }, ref) {
  return (
    <motion.button ref={ref} type={type} whileHover={{ y: disabled || memuat ? 0 : -1 }} whileTap={{ scale: 0.96 }} transition={pegas} disabled={disabled || memuat}
      className={cx('relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-xl font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-55',
        kecil ? 'h-8 px-3 text-[13px]' : besar ? 'h-12 px-6 text-[15px]' : 'h-10 px-4 text-sm', GAYA[varian], memuat && 'kilau', className)} {...rest}>
      {memuat ? <Loader2 className="size-4 animate-spin" /> : ikon}
      {children}
    </motion.button>
  );
});

export function TombolIkon({ className, label, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" title={label} aria-label={label}
      className={cx('grid size-9 place-items-center rounded-xl text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 active:scale-90', className)} {...rest}>
      {children}
    </button>
  );
}

/* ---------- Isian ---------- */
export function Kolom({ label, wajib, petunjuk, galat, children, className }: { label: string; wajib?: boolean; petunjuk?: ReactNode; galat?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1.5 block text-[13px] font-semibold text-stone-600">{label} {wajib && <span className="text-rose-500">*</span>}</span>
      {children}
      {galat ? <span className="mt-1 block text-xs text-rose-600">{galat}</span> : petunjuk && <span className="mt-1 block text-xs text-stone-400">{petunjuk}</span>}
    </label>
  );
}
export const Masukan = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Masukan({ className, ...p }, ref) {
  return <input ref={ref} className={cx('input', className)} {...p} />;
});

/** Isian kata sandi dengan tombol tampil/sembunyikan. */
export const MasukanSandi = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>>(function MasukanSandi({ className, ...p }, ref) {
  const [lihat, setLihat] = useState(false);
  return (
    <div className="relative min-w-0 flex-1">
      <input ref={ref} type={lihat ? 'text' : 'password'} className={cx('input pr-11', className)} {...p} />
      <button type="button" onClick={() => setLihat((v) => !v)} aria-pressed={lihat}
        className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
        aria-label={lihat ? tx("Sembunyikan kata sandi") : tx("Tampilkan kata sandi")} title={lihat ? tx("Sembunyikan") : tx("Tampilkan")}>
        {lihat ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
});

/** Pilihan bersebelahan dengan indikator yang meluncur (layoutId). */
export function Segmen<T extends string | number>({ nilai, ubah, opsi, id, kecil }: { nilai: T; ubah: (v: T) => void; opsi: { nilai: T; label: ReactNode; jumlah?: number }[]; id: string; kecil?: boolean }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-2xl bg-stone-100 p-1">
      {opsi.map((o) => (
        <button key={String(o.nilai)} type="button" onClick={() => ubah(o.nilai)} aria-pressed={nilai === o.nilai}
          className={cx('relative rounded-xl font-semibold transition-colors', kecil ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-[13px]', nilai === o.nilai ? 'text-stone-900' : 'text-stone-500 hover:text-stone-800')}>
          {nilai === o.nilai && <motion.span layoutId={`segmen-${id}`} transition={pegas} className="absolute inset-0 rounded-xl bg-permukaan shadow-sm" />}
          <span className="relative flex items-center gap-1.5">{o.label}{o.jumlah !== undefined && <span className="rounded-md bg-stone-200/70 px-1.5 text-[11px] text-stone-600">{o.jumlah}</span>}</span>
        </button>
      ))}
    </div>
  );
}

/** Tab bergaris bawah dengan indikator meluncur. */
export function Tab<T extends string>({ nilai, ubah, opsi, id }: { nilai: T; ubah: (v: T) => void; opsi: { nilai: T; label: ReactNode }[]; id: string }) {
  return (
    <div role="tablist" className="gulir-tipis flex gap-1 overflow-x-auto overflow-y-hidden border-b border-stone-200">
      {opsi.map((o) => (
        <button key={o.nilai} role="tab" type="button" aria-selected={nilai === o.nilai} onClick={() => ubah(o.nilai)}
          className={cx('relative shrink-0 px-3.5 pb-3 pt-2 text-sm font-semibold transition-colors', nilai === o.nilai ? 'text-stone-900' : 'text-stone-500 hover:text-stone-800')}>
          {o.label}
          {nilai === o.nilai && <motion.span layoutId={`tab-${id}`} transition={pegas} className="absolute inset-x-2 bottom-0 h-[3px] rounded-full bg-aksen-500" />}
        </button>
      ))}
    </div>
  );
}

export function Saklar({ aktif, ubah, label, keterangan }: { aktif: boolean; ubah: (v: boolean) => void; label?: ReactNode; keterangan?: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={aktif} onClick={() => ubah(!aktif)} className="flex w-full items-center gap-3 text-left text-sm font-medium text-stone-700">
      <span className={cx('flex h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors', aktif ? 'justify-end bg-aksen-500' : 'justify-start bg-stone-300')}>
        <motion.span layout transition={pegas} className="size-5 rounded-full bg-white shadow" />
      </span>
      <span className="min-w-0"><span className="block">{label}</span>{keterangan && <span className="block text-xs font-normal text-stone-400">{keterangan}</span>}</span>
    </button>
  );
}

/* ---------- Kartu, lencana, avatar ---------- */
export function Kartu({ className, children, angkat, ...rest }: HTMLMotionProps<'div'> & { angkat?: boolean }) {
  return (
    <motion.div whileHover={angkat ? { y: -3, boxShadow: '0 16px 40px -16px rgb(41 24 12 / 0.25)' } : undefined} transition={pegas} className={cx('kartu', className)} {...rest}>
      {children}
    </motion.div>
  );
}
export function LencanaTier({ tier, className }: { tier: number; className?: string }) {
  const g = ['', 'bg-stone-100 text-stone-700', 'bg-amber-100 text-amber-800', 'bg-aksen-100 text-aksen-800', 'bg-[var(--a-900)] text-[var(--a-200)]', 'bg-gradient-to-br from-aksen-500 to-rose-600 text-white'][tier];
  return <span className={cx('inline-flex h-6 items-center rounded-lg px-2 text-xs font-extrabold tracking-wide', g, className)}>T{tier}</span>;
}
export function Label({ children, warna = 'stone' }: { children: ReactNode; warna?: 'stone' | 'aksen' | 'hijau' | 'merah' | 'biru' }) {
  const g = { stone: 'bg-stone-100 text-stone-600', aksen: 'bg-aksen-50 text-aksen-700', hijau: 'bg-emerald-50 text-emerald-700', merah: 'bg-rose-50 text-rose-700', biru: 'bg-sky-50 text-sky-700' }[warna];
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', g)}>{children}</span>;
}
export function Avatar({ nama, besar }: { nama: string; besar?: boolean }) {
  return <span className={cx('grid shrink-0 place-items-center rounded-xl font-bold', besar ? 'size-12 text-base' : 'size-9 text-sm', warnaAvatar(nama))}>{inisial(nama)}</span>;
}

/* ---------- Angka yang menghitung naik ---------- */
export function AngkaNaik({ nilai, durasi = 1.1, className, format = (n: number) => new Intl.NumberFormat('id-ID').format(Math.round(n)) }: { nilai: number; durasi?: number; className?: string; format?: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const terlihat = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const teks = useTransform(mv, format);
  useEffect(() => {
    if (!terlihat) return;
    const a = animate(mv, nilai, { duration: durasi, ease: [0.22, 1, 0.36, 1] });
    return () => a.stop();
  }, [nilai, terlihat, durasi, mv]);
  return <motion.span ref={ref} className={cx('angka', className)}>{teks}</motion.span>;
}

/** Bilah progres yang mengisi dengan animasi saat terlihat. */
export function Bilah({ nilai, warna = 'bg-gradient-to-r from-aksen-400 to-aksen-600', tinggi = 'h-2.5', karat = 0 }: { nilai: number; warna?: string; tinggi?: string; karat?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const terlihat = useInView(ref, { once: true });
  return (
    <div ref={ref} className={cx('relative overflow-hidden rounded-full bg-stone-100', tinggi)}>
      <motion.div className={cx('absolute inset-y-0 left-0 rounded-full', warna)} initial={{ width: 0 }} animate={{ width: terlihat ? `${Math.min(100, nilai * 100)}%` : 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      {karat > 0 && (
        <motion.div className="absolute inset-y-0 rounded-r-full bg-[repeating-linear-gradient(45deg,transparent_0_4px,rgb(120_53_15/0.25)_4px_6px)]"
          initial={{ opacity: 0 }} animate={{ opacity: terlihat ? 1 : 0 }} transition={{ delay: 0.8 }} style={{ left: `${(nilai - karat) * 100}%`, width: `${karat * 100}%` }} />
      )}
    </div>
  );
}

/* ---------- Jendela (modal) ---------- */
export function Jendela({ buka, tutup, judul, children, lebar = 'max-w-lg' }: { buka: boolean; tutup: () => void; judul: ReactNode; children: ReactNode; lebar?: string }) {
  useKunciGulir(buka);
  useEffect(() => {
    if (!buka) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') tutup(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [buka, tutup]);
  return (
    <AnimatePresence>
      {buka && (
        <motion.div className="fixed inset-0 z-[70] grid place-items-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: 'none' }}>
          <div className="absolute inset-0 bg-arang-900/40 backdrop-blur-[3px]" onClick={tutup} />
          <motion.div role="dialog" aria-modal="true" initial={{ scale: 0.92, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, opacity: 0 }} transition={pegas}
            className={cx('relative max-h-[90vh] w-full overflow-y-auto rounded-3xl bg-permukaan p-6 shadow-melayang', lebar)}>
            <div className="mb-4 flex items-start justify-between gap-4">
              <h3 className="text-lg font-extrabold text-stone-900">{judul}</h3>
              <TombolIkon label={tx("Tutup")} onClick={tutup}><X className="size-4" /></TombolIkon>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Kosong({ ikon, judul, teks, aksi }: { ikon: ReactNode; judul: string; teks?: ReactNode; aksi?: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-stone-300 px-6 py-14 text-center">
      <motion.span initial={{ scale: 0.6, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={pegas} className="grid size-14 place-items-center rounded-2xl bg-aksen-50 text-aksen-600">{ikon}</motion.span>
      <h3 className="text-base font-bold text-stone-800">{judul}</h3>
      {teks && <p className="max-w-sm text-sm text-stone-500">{teks}</p>}
      {aksi}
    </motion.div>
  );
}

/** Teks kurikulum: [[kode]] menjadi kode inline (React escape otomatis — aman dari XSS). */
export function TeksKaya({ teks: asli, mentah }: { teks: string; mentah?: boolean }) {
  // [[kode]] atau `kode` → kode sebaris, **tebal** → huruf tebal, *miring* → huruf miring
  const terjemah = useKonten(mentah ? undefined : asli);
  const teks = mentah ? asli : terjemah;
  const dk = mentah ? undefined : '';
  const bagian = teks.split(/(\[\[.+?\]\]|`[^`\n]+`|\*\*[^*]+\*\*|\*(?=\S)[^*\n]+?(?<=\S)\*)/g);
  return <>{bagian.map((b, i) => (b.startsWith('[[') && b.endsWith(']]') ? <code key={i} className="kode-inline">{b.slice(2, -2)}</code>
    : b.length > 2 && b.startsWith('`') && b.endsWith('`') ? <code key={i} className="kode-inline">{b.slice(1, -1)}</code>
    : b.startsWith('**') && b.endsWith('**') && b.length > 4 ? <b key={i} data-konten={dk} className="font-bold text-stone-900">{b.slice(2, -2)}</b>
    : b.length > 2 && b.startsWith('*') && b.endsWith('*') ? <i key={i} data-konten={dk}><TeksKaya mentah teks={b.slice(1, -1)} /></i> : <span key={i} data-konten={dk}>{b}</span>))}</>;
}

/** Teks isi (judul materi, soal, cerita) yang ikut diterjemahkan otomatis saat antarmuka English. */
export function Konten({ teks }: { teks: string | undefined }) {
  return <>{useKonten(teks)}</>;
}

/** Wadah halaman dengan animasi masuk + daftar anak yang muncul bertahap. */
export const muncul = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: pegasLembut } };
export const bertahap = (jeda = 0.05) => ({ hidden: {}, show: { transition: { staggerChildren: jeda } } });
export function JudulHalaman({ judul, sub, aksi }: { judul: ReactNode; sub?: ReactNode; aksi?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-stone-900 sm:text-[32px]">{judul}</h1>
        {sub && <p className="mt-1 max-w-2xl text-[15px] text-stone-500">{sub}</p>}
      </div>
      {aksi}
    </div>
  );
}

/* ---------- Pilihan (dropdown kustom, pengganti <select>) ----------
 * Daftar dirender lewat portal agar tidak terpotong oleh tabel/kontainer yang ber-overflow.
 * Keyboard: ↑/↓ memilih, Enter/Spasi membuka & memilih, Esc menutup. */
export type OpsiPilihan<T extends string> = { nilai: T; label: ReactNode; keterangan?: ReactNode };
export function Pilihan<T extends string>({ nilai, ubah, opsi, disabled, kecil, className, label }: {
  nilai: T; ubah: (v: T) => void; opsi: OpsiPilihan<T>[]; disabled?: boolean; kecil?: boolean; className?: string; label?: string;
}) {
  const [buka, setBuka] = useState(false);
  const [sorot, setSorot] = useState(0);
  const [pos, setPos] = useState<{ left: number; top: number; width: number; atas: boolean } | null>(null);
  const tombol = useRef<HTMLButtonElement>(null);
  const daftar = useRef<HTMLUListElement>(null);
  const terpilih = opsi.find((o) => o.nilai === nilai);

  const hitungPosisi = () => {
    const r = tombol.current?.getBoundingClientRect();
    if (!r) return;
    const tinggi = Math.min(280, opsi.length * 44 + 12);
    const atas = window.innerHeight - r.bottom < tinggi + 12 && r.top > tinggi + 12;
    const lebar = Math.min(Math.max(r.width, 220), window.innerWidth - 16);
    setPos({ left: Math.max(8, Math.min(r.left, window.innerWidth - lebar - 8)), top: atas ? r.top - 6 : r.bottom + 6, width: lebar, atas });
  };
  const bukaDaftar = () => { if (disabled) return; hitungPosisi(); setSorot(Math.max(0, opsi.findIndex((o) => o.nilai === nilai))); setBuka(true); };
  const pilih = (v: T) => { ubah(v); setBuka(false); tombol.current?.focus(); };

  useEffect(() => {
    if (!buka) return;
    const tutup = (e: Event) => { const t = e.target as Node; if (!tombol.current?.contains(t) && !daftar.current?.contains(t)) setBuka(false); };
    const geser = (e: Event) => { if (!daftar.current?.contains(e.target as Node)) setBuka(false); };
    document.addEventListener('pointerdown', tutup);
    window.addEventListener('scroll', geser, true);
    window.addEventListener('resize', geser);
    return () => { document.removeEventListener('pointerdown', tutup); window.removeEventListener('scroll', geser, true); window.removeEventListener('resize', geser); };
  }, [buka]);

  const tekan = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (!buka && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); bukaDaftar(); return; }
    if (!buka) return;
    if (e.key === 'Escape') { e.preventDefault(); setBuka(false); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSorot((s) => Math.min(opsi.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSorot((s) => Math.max(0, s - 1)); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const o = opsi[sorot]; if (o) pilih(o.nilai); }
    else if (e.key === 'Tab') setBuka(false);
  };

  return (
    <>
      <motion.button ref={tombol} type="button" disabled={disabled} onClick={() => (buka ? setBuka(false) : bukaDaftar())} onKeyDown={tekan}
        whileTap={disabled ? undefined : { scale: 0.97 }} transition={pegas}
        aria-haspopup="listbox" aria-expanded={buka} aria-label={label}
        className={cx('inline-flex items-center justify-between gap-2 rounded-xl border bg-permukaan text-left font-semibold text-stone-700 transition',
          kecil ? 'h-8 px-2.5 text-[13px]' : 'h-10 px-3.5 text-sm',
          buka ? 'border-aksen-400 ring-4 ring-aksen-100' : 'border-stone-200 hover:border-stone-300',
          disabled && 'cursor-not-allowed bg-stone-50 text-stone-400', className)}>
        <span className="truncate capitalize">{terpilih?.label ?? '—'}</span>
        <motion.span animate={{ rotate: buka ? 180 : 0 }} transition={pegas} className="text-stone-400"><ChevronDown className="size-4" /></motion.span>
      </motion.button>
      {createPortal(
        <AnimatePresence>
          {buka && pos && (
            <motion.ul ref={daftar} role="listbox" tabIndex={-1}
              initial={{ opacity: 0, y: pos.atas ? 6 : -6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: pos.atas ? 4 : -4, scale: 0.98, transition: { duration: 0.12 } }} transition={pegas}
              style={{ position: 'fixed', left: pos.left, width: pos.width, ...(pos.atas ? { bottom: window.innerHeight - pos.top } : { top: pos.top }), transformOrigin: pos.atas ? 'bottom' : 'top' }}
              className="z-[90] max-h-[280px] overflow-y-auto rounded-2xl border border-stone-200 bg-permukaan p-1.5 shadow-melayang">
              {opsi.map((o, i) => (
                <li key={o.nilai} role="option" aria-selected={o.nilai === nilai} onMouseEnter={() => setSorot(i)} onClick={() => pilih(o.nilai)}
                  className="relative flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm">
                  {sorot === i && <motion.span layoutId={`pilihan-sorot-${label ?? ''}`} transition={pegas} className="absolute inset-0 rounded-xl bg-aksen-50" />}
                  <span className="relative min-w-0 flex-1">
                    <span className={cx('block capitalize', o.nilai === nilai ? 'font-bold text-aksen-700' : 'font-medium text-stone-700')}>{typeof o.label === 'string' ? tx(o.label) : o.label}</span>
                    {o.keterangan && <span className="block text-xs text-stone-400">{typeof o.keterangan === 'string' ? tx(o.keterangan) : o.keterangan}</span>}
                  </span>
                  {o.nilai === nilai && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={pegas} className="relative text-aksen-600"><Check className="size-4" strokeWidth={3} /></motion.span>}
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}

/* ---------- Mengambang (popover) ----------
 * Panel yang menempel pada elemen jangkar, dirender lewat portal. Tutup saat klik di luar, Esc, atau ukuran layar berubah. */
export function Mengambang({ jangkar, buka, tutup, children, rata = 'kanan', lebar = 340, className }: {
  jangkar: RefObject<HTMLElement | null>; buka: boolean; tutup: () => void; children: ReactNode; rata?: 'kiri' | 'kanan'; lebar?: number; className?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; w: number } | null>(null);
  useEffect(() => {
    if (!buka) return;
    const hitung = () => {
      const r = jangkar.current?.getBoundingClientRect(); if (!r) return;
      const w = Math.min(lebar, window.innerWidth - 16);
      const kiri = rata === 'kanan' ? r.right - w : r.left;
      setPos({ left: Math.max(8, Math.min(kiri, window.innerWidth - w - 8)), top: r.bottom + 8, w });
    };
    hitung();
    const luar = (e: Event) => { const t = e.target as Node; if (!panel.current?.contains(t) && !jangkar.current?.contains(t)) tutup(); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { tutup(); jangkar.current?.focus(); } };
    document.addEventListener('pointerdown', luar); document.addEventListener('keydown', esc); window.addEventListener('resize', hitung);
    return () => { document.removeEventListener('pointerdown', luar); document.removeEventListener('keydown', esc); window.removeEventListener('resize', hitung); };
  }, [buka, jangkar, tutup, rata, lebar]);
  return createPortal(
    <AnimatePresence>
      {buka && pos && (
        <motion.div ref={panel} role="dialog" initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }} style={{ position: 'fixed', left: pos.left, top: pos.top, width: pos.w, transformOrigin: rata === 'kanan' ? 'top right' : 'top left' }}
          className={cx('z-[80] max-h-[calc(100dvh-90px)] overflow-y-auto rounded-3xl border border-stone-200/80 bg-permukaan p-4 shadow-melayang', className)}>
          {children}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
