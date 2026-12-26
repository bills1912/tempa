/** Tata letak utama: menu samping (bisa diringkas), bilah atas, sesi fokus, dan pencarian cepat (Ctrl+K). */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useKunciGulir } from '../lib/kunciGulir';
import { useGulirRute } from '../lib/gulirRute';
import { NavLink, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { BellRinging, BookOpenText, Books, Bug, Certificate, ChartLineUp, Compass, GearSix, GraduationCap, House, Medal, TreeStructure, UsersThree } from '@phosphor-icons/react';
import { ChevronsLeft, CloudCheck, CloudOff, CornerDownLeft, Loader2, LogOut, Menu, Search, Timer, X } from 'lucide-react';
import { api } from '../lib/api';
import { useBelajar } from '../lib/belajar';
import { useDetik, useFitur } from '../lib/hooks';
import type { Pengguna } from '../lib/types';
import { BAHASA, JALUR, KESULITAN, KISAH, TANTANGAN } from '../../shared/kurikulum/index.ts';
import { LEVEL, PELAJARAN_MODUL } from '../../shared/modul/index.ts';
import { Avatar, LencanaTier, cx, pegas, Konten } from './ui';
import { Kredit } from './Kredit';
import { Logo } from './Logo';
import { JamDunia } from './JamDunia';
import { PemilihTampilan } from './PemilihTampilan';
import { PemilihBahasa } from './PemilihBahasa';
import { IndikatorTerjemah } from './IndikatorTerjemah';
import { pilih as pilihTeks, tx, useBahasa } from '../lib/bahasa';

export function Tata({ pengguna, children }: { pengguna: Pengguna; children: ReactNode }) {
  const fitur = useFitur();
  const bahasa = useBahasa();
  const MENU = useMemo(() => [
    { ke: '/', label: tx("Beranda"), ikon: House },
    { ke: '/peta', label: tx("Peta Skill"), ikon: Compass, fitur: 'peta' },
    { ke: '/modul', label: tx("Modul Belajar"), ikon: Books, fitur: 'modul' },
    { ke: '/akademi', label: tx("Akademi"), ikon: GraduationCap, fitur: 'akademi' },
    { ke: '/visualizer', label: tx("Visualizer Model"), ikon: TreeStructure, fitur: 'visualizer' },
    { ke: '/penempatan', label: tx("Tes Penempatan"), ikon: Medal, fitur: 'penempatan' },
    { ke: '/skor', label: tx("Skor & Riwayat"), ikon: ChartLineUp, fitur: 'skor' },
    { ke: '/pengingat', label: tx("Pengingat"), ikon: BellRinging, fitur: 'pengingat' },
    ...(pengguna.peran !== 'pelajar' ? [{ ke: '/tim', label: tx("Tim"), ikon: UsersThree, fitur: 'tim' }] : []),
    { ke: '/bongkar', label: pilihTeks('Bongkar Kode AI', 'Break the AI Code'), ikon: Bug },
    { ke: '/sertifikat', label: pilihTeks('Sertifikat', 'Certificates'), ikon: Certificate },
    { ke: '/pengaturan', label: tx("Pengaturan"), ikon: GearSix },
    { ke: '/panduan', label: tx("Panduan"), ikon: BookOpenText },
  ].filter((m) => fitur(m.fitur)), [pengguna.peran, fitur, bahasa]);
  const [laci, setLaci] = useState(false);
  const [ringkas, setRingkas] = useState(() => { try { return localStorage.getItem('tempa-menu-ringkas') === '1'; } catch { return false; } });
  const ubahRingkas = (v: boolean) => { setRingkas(v); try { localStorage.setItem('tempa-menu-ringkas', v ? '1' : '0'); } catch { /* */ } };
  const [cari, setCari] = useState(false);
  const lokasi = useLocation();
  useEffect(() => setLaci(false), [lokasi.pathname]);
  useGulirRute();
  useKunciGulir(laci);
  // Laci tertutup sendiri bila layar melebar ke ukuran desktop atau Escape ditekan (gulir tidak tertinggal terkunci)
  useEffect(() => {
    if (!laci) return;
    const lebar = window.matchMedia('(min-width: 1024px)');
    const cek = () => { if (lebar.matches) setLaci(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setLaci(false); };
    cek(); lebar.addEventListener('change', cek); window.addEventListener('keydown', esc);
    return () => { lebar.removeEventListener('change', cek); window.removeEventListener('keydown', esc); };
  }, [laci]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setCari((v) => !v); } };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);
  const keluar = async () => { try { await api.post('/auth/keluar'); } catch { /* tetap keluar */ } window.location.replace('/'); };

  const isi = (r: boolean) => (
    <div className="flex h-full flex-col">
      <div className={cx('flex shrink-0 items-center gap-3 py-6', r ? 'justify-center' : 'px-5')}>
        <Logo className="size-10 shrink-0" whileHover={{ rotate: -12, scale: 1.06 }} transition={pegas} />
        {!r && (
          <motion.div initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="min-w-0 whitespace-nowrap">
            <div className="text-[19px] font-extrabold leading-tight tracking-tight text-stone-900">Tempa</div>
            <div className="text-xs font-medium text-stone-400">{tx("Bengkel skill coding")}</div>
          </motion.div>
        )}
      </div>
      <button onClick={() => setCari(true)} title={r ? tx("Cari cepat") : undefined} aria-label={tx("Cari cepat")}
        className={cx('mb-3 flex h-11 shrink-0 items-center rounded-xl border border-stone-200 bg-permukaan text-sm text-stone-500 transition hover:border-stone-300 hover:text-stone-700', r ? 'mx-auto w-11 justify-center' : 'mx-4 gap-2.5 px-3')}>
        <Search className="size-[18px] shrink-0" />{!r && <><span translate="no" className="min-w-0 flex-1 truncate text-left">{pilihTeks('Cari…', 'Search…')}</span><kbd className="hidden shrink-0 whitespace-nowrap lg:block rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-semibold text-stone-500">Ctrl K</kbd></>}
      </button>
      <MenuGulir rute={lokasi.pathname} kunci={r}>
        {MENU.map((m) => (
          <NavLink key={m.ke} to={m.ke} end={m.ke === '/' || m.ke === '/akademi' ? m.ke === '/' : false} title={r ? m.label : undefined} className="relative block">
            {({ isActive }) => (
              <span className={cx('relative flex items-center gap-3 rounded-xl py-2.5 text-[15px] font-semibold transition-colors', r ? 'justify-center' : 'px-3', isActive ? 'text-aksen-800' : 'text-stone-500 hover:bg-stone-100/70 hover:text-stone-800')}>
                {isActive && <motion.span layoutId={r ? 'menu-r' : 'menu'} transition={pegas} className="absolute inset-0 rounded-xl bg-aksen-100/70" />}
                <m.ikon className="relative size-5 shrink-0" weight={isActive ? 'duotone' : 'regular'} />
                {!r && <span className="relative whitespace-nowrap">{m.label}</span>}
              </span>
            )}
          </NavLink>
        ))}
      </MenuGulir>
      <div className={cx('m-3 flex shrink-0 items-center gap-3 rounded-2xl bg-permukaan p-3 shadow-lembut', r && 'flex-col p-2')}>
        <Avatar nama={pengguna.nama} />
        {!r && <div className="min-w-0 flex-1" translate="no"><div className="truncate text-sm font-bold text-stone-800">{pengguna.nama}</div><div className="truncate text-xs capitalize text-stone-400">{pengguna.peran} · @{pengguna.username}</div></div>}
        <button onClick={keluar} title={tx("Keluar")} aria-label={tx("Keluar")} className="rounded-lg p-2 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"><LogOut className="size-4" /></button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh lg:flex">
      {/* fixed + pengganjal (bukan sticky): saat jendela terbuka body dikunci position:fixed, elemen sticky ikut terangkat */}
      <motion.div aria-hidden animate={{ width: ringkas ? 88 : 264 }} transition={pegas} className="hidden shrink-0 lg:block" />
      <motion.aside animate={{ width: ringkas ? 88 : 264 }} transition={pegas} className="fixed inset-y-0 left-0 z-40 hidden h-dvh border-r border-stone-200/70 bg-kanvas/80 backdrop-blur lg:block">
        {isi(ringkas)}
        <button onClick={() => ubahRingkas(!ringkas)} aria-label={ringkas ? tx("Lebarkan menu") : tx("Ringkas menu")}
          className="absolute -right-3 top-8 z-10 grid size-6 place-items-center rounded-full border border-stone-200 bg-permukaan text-stone-500 shadow-sm transition hover:text-stone-800">
          <motion.span animate={{ rotate: ringkas ? 180 : 0 }} transition={pegas}><ChevronsLeft className="size-3.5" /></motion.span>
        </button>
      </motion.aside>

      <AnimatePresence>
        {laci && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: 'none' }}>
            <div className="absolute inset-0 bg-arang-900/30" onClick={() => setLaci(false)} />
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={pegas} className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-hidden bg-kanvas shadow-melayang">{isi(false)}</motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <BilahAtas bukaLaci={() => setLaci(true)} />
        <main key={lokasi.pathname} className="masuk-halaman mx-auto w-full max-w-[1320px] flex-1 px-4 pb-10 pt-4 sm:px-6 lg:px-10">
          {pengguna.lewat && (
            <div className="mb-5 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200/70">
              {tx("Dibuka dari")} <b>Master Admin</b>{" "}{tx("oleh")}{" "}{pengguna.lewat}{" "}{tx("sebagai")}{" "}<b translate="no">{pengguna.nama}</b>{tx(". Kata sandi dan verifikasi 2 langkah akun ini tidak bisa diubah dari sesi ini.")}{" "}</div>
          )}
          {children}
        </main>
        <Kredit className="px-4 pb-6" />
      </div>
      <CariCepat buka={cari} tutup={() => setCari(false)} />
    </div>
  );
}

/** Hanya daftar menu yang bergulir; logo, pencarian, dan akun tetap di tempat. */
function MenuGulir({ rute, kunci, children }: { rute: string; kunci: boolean; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [tepi, setTepi] = useState({ atas: false, bawah: false });
  const ukur = useCallback(() => {
    const n = ref.current;
    if (!n) return;
    const atas = n.scrollTop > 2, bawah = n.scrollHeight - n.clientHeight - n.scrollTop > 2;
    setTepi((t) => (t.atas === atas && t.bawah === bawah ? t : { atas, bawah }));
  }, []);
  useEffect(() => {
    const n = ref.current;
    if (!n) return;
    const a = n.querySelector<HTMLElement>('[aria-current="page"]');
    if (a) {
      const k = a.getBoundingClientRect(), w = n.getBoundingClientRect();
      if (k.top < w.top + 24) n.scrollTop -= w.top + 24 - k.top; else if (k.bottom > w.bottom - 24) n.scrollTop += k.bottom - w.bottom + 24;
    }
    ukur();
    const o = new ResizeObserver(ukur); o.observe(n);
    return () => o.disconnect();
  }, [rute, kunci, ukur]);
  return <nav ref={ref} translate="no" onScroll={ukur} data-atas={tepi.atas || undefined} data-bawah={tepi.bawah || undefined} className="gulir-menu min-h-0 flex-1 space-y-0.5 overflow-y-auto overscroll-contain py-1">{children}</nav>;
}

function BilahAtas({ bukaLaci }: { bukaLaci: () => void }) {
  const { fokus, status, progres } = useBelajar();
  useDetik(Boolean(fokus.mulai) && !fokus.dijeda); // hanya pemicu render tiap detik
  const detik = fokus.mulai ? Math.floor(fokus.berjalan(Date.now()) / 1000) : 0;
  const target = progres.pengingat.durasi * 60;
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-stone-200/60 bg-kanvas/80 px-4 py-3 backdrop-blur sm:px-6 lg:px-10">
      <button onClick={bukaLaci} className="rounded-xl p-2 text-stone-600 hover:bg-stone-100 lg:hidden" aria-label={tx("Buka menu")}><Menu className="size-5" /></button>
      <div className="hidden sm:block"><JamDunia /></div>
      <div className="flex-1" />
      <motion.span key={status} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="hidden items-center gap-1.5 text-xs font-semibold text-stone-400 sm:flex">
        {status === 'menyimpan' ? <><Loader2 className="size-3.5 animate-spin" />{" "}{tx("Menyimpan…")}</> : status === 'gagal' ? <><CloudOff className="size-3.5 text-rose-500" />{" "}{tx("Belum tersinkron")}</> : <><CloudCheck className="size-3.5 text-emerald-500" />{" "}{tx("Tersimpan")}</>}
      </motion.span>
      <motion.button layout whileTap={{ scale: 0.95 }} transition={pegas} onClick={() => { if (!fokus.mulai) fokus.nyalakan(); else if (window.confirm(tx("Akhiri sesi fokus sekarang?"))) fokus.matikan(); }}
        title={fokus.mulai ? tx("Sesi fokus berjalan: dijeda otomatis saat kamu pindah tab/aplikasi, lanjut saat kembali. Klik untuk mengakhiri.") : tx("Mulai sesi fokus")}
        className={cx('relative flex h-10 shrink-0 items-center gap-2 overflow-hidden rounded-full px-3 text-sm font-bold sm:px-4', fokus.mulai ? 'bg-stone-900 text-permukaan' : 'border border-stone-200 bg-permukaan text-stone-700 hover:border-stone-300')}>
        {fokus.mulai && <motion.span className="absolute inset-y-0 left-0 bg-aksen-500/30" animate={{ width: `${Math.min(100, (detik / target) * 100)}%` }} />}
        <Timer className={cx('relative size-4', fokus.mulai !== null && 'text-aksen-300')} />
        <span className="relative angka whitespace-nowrap">{fokus.mulai ? `${String(Math.floor(detik / 60)).padStart(2, '0')}:${String(detik % 60).padStart(2, '0')}` : <><span className="sm:hidden">{tx("Fokus")}</span><span className="hidden sm:inline">{tx("Mulai sesi fokus")}</span></>}{fokus.mulai && <span className="hidden sm:inline"> / {progres.pengingat.durasi}m</span>}</span>
      </motion.button>
      <PemilihBahasa />
      <IndikatorTerjemah />
      <PemilihTampilan />
    </header>
  );
}

function CariCepat({ buka, tutup }: { buka: boolean; tutup: () => void }) {
  const [q, setQ] = useState('');
  const [pilih, setPilih] = useState(0);
  const nav = useNavigate();
  const fitur = useFitur();
  const hasil = useMemo(() => {
    const k = q.trim().toLowerCase();
    return [...TANTANGAN, ...KISAH, ...(fitur('modul') ? PELAJARAN_MODUL : [])].filter((c) => !k || [c.title, c.kasus, BAHASA[c.lang], JALUR[c.track], c.mode === 'cerita' ? `cerita ${tx(KESULITAN[c.kesulitan!].nama)}` : c.mode === 'modul' ? `modul ${tx(LEVEL[c.tier].nama)}` : `t${c.tier}`].join(' ').toLowerCase().includes(k)).slice(0, 8);
  }, [q, fitur]);
  useEffect(() => { if (buka) { setQ(''); setPilih(0); } }, [buka]);
  const pergi = (id: string) => { tutup(); nav(PELAJARAN_MODUL.some((p) => p.id === id) ? `/modul/${id}` : `/tantangan/${id}`); };
  return (
    <AnimatePresence>
      {buka && (
        <motion.div className="fixed inset-0 z-[65] flex items-start justify-center p-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, pointerEvents: 'none' }}>
          <div className="absolute inset-0 bg-arang-900/40 backdrop-blur-[3px]" onClick={tutup} />
          <motion.div initial={{ y: -20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: -10, opacity: 0 }} transition={pegas} className="relative w-full max-w-xl overflow-hidden rounded-3xl bg-permukaan shadow-melayang">
            <div className="flex items-center gap-3 border-b border-stone-100 px-5">
              <Search className="size-5 text-stone-400" />
              <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setPilih(0); }} placeholder={tx("Cari tantangan, misi cerita, bahasa, atau bidang…")} className="h-14 flex-1 bg-transparent text-[15px] outline-none"
                onKeyDown={(e) => {
                  if (e.key === 'Escape') tutup();
                  if (e.key === 'ArrowDown') { e.preventDefault(); setPilih((p) => Math.min(hasil.length - 1, p + 1)); }
                  if (e.key === 'ArrowUp') { e.preventDefault(); setPilih((p) => Math.max(0, p - 1)); }
                  if (e.key === 'Enter' && hasil[pilih]) pergi(hasil[pilih].id);
                }} />
              <button onClick={tutup} className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100" aria-label={tx("Tutup")}><X className="size-4" /></button>
            </div>
            <ul className="max-h-[50vh] overflow-y-auto p-2">
              {hasil.map((c, i) => (
                <li key={c.id}>
                  <button onMouseEnter={() => setPilih(i)} onClick={() => pergi(c.id)} className="relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left">
                    {pilih === i && <motion.span layoutId="cari-pilih" transition={pegas} className="absolute inset-0 rounded-2xl bg-aksen-50" />}
                    <LencanaTier tier={c.tier} className="relative" />
                    <span className="relative min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-stone-800"><Konten teks={c.title} /></span><span className="block text-xs text-stone-400">{BAHASA[c.lang]} · {c.mode === 'cerita' ? `Mode Cerita · ${tx(KESULITAN[c.kesulitan!].nama)}` : c.mode === 'modul' ? `Modul · Level ${c.tier} ${tx(LEVEL[c.tier].nama)}` : JALUR[c.track]}</span></span>
                    {pilih === i && <CornerDownLeft className="relative size-4 text-aksen-500" />}
                  </button>
                </li>
              ))}
              {!hasil.length && <li className="px-3 py-8 text-center text-sm text-stone-400">{tx("Tidak ada yang cocok.")}</li>}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
