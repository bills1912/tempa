/** Halaman masuk / daftar / setup admin pertama / verifikasi 2 langkah — dengan Cloudflare Turnstile. */
import { Logo } from '../components/Logo';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Eye, EyeOff, KeyRound, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { api, queryClient } from '../lib/api';
import type { InfoSaya } from '../lib/types';
import { Kolom, Masukan, Segmen, Tombol, cx, pegas } from '../components/ui';
import { Turnstile, type PeganganTurnstile } from '../components/Turnstile';
import { IlustrasiLandasan, LatarBara } from '../components/Latar';
import { Kredit } from '../components/Kredit';
import { tautanKontak } from '../../shared/kontak.ts';
import { KodePulih } from '../components/KodePulih';
import { pilih, tx } from '../lib/bahasa';
import { PemilihBahasa } from '../components/PemilihBahasa';

type Mode = 'masuk' | 'daftar' | 'lupa';

export function Masuk({ info }: { info: InfoSaya }) {
  const lokasi = useLocation();
  const pindah = useNavigate();
  const undangan = new URLSearchParams(location.search).get('undangan') ?? '';
  const [mode, setMode] = useState<Mode>(info.perluSetup || undangan || ((lokasi.pathname === '/daftar' || new URLSearchParams(lokasi.search).has('paket')) && info.modePendaftaran !== 'undangan') ? 'daftar' : 'masuk');
  const [infoUndangan, setInfoUndangan] = useState<{ sah: boolean; peran?: string; untuk?: string | null } | null>(null);
  const [tiket2fa, setTiket2fa] = useState<string | null>(null);
  const [galat, setGalat] = useState('');
  const [proses, setProses] = useState(false);
  const [sukses, setSukses] = useState('');
  const [kodeBaru, setKodeBaru] = useState<{ kode: string; lalu: 'aplikasi' | 'masuk' } | null>(null);
  const [lewatEmail, setLewatEmail] = useState(false);
  const [lihatSandi, setLihatSandi] = useState(false);
  const [token, setToken] = useState('');
  const ts = useRef<PeganganTurnstile>(null);
  const [f, setF] = useState({ nama: '', email: '', username: '', sandi: '', kode_setup: '', kode: '', pulih: '' });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (!undangan) return;
    api.get<{ sah: boolean; peran?: string; untuk?: string | null }>(`/auth/undangan/${encodeURIComponent(undangan)}`).then(setInfoUndangan).catch(() => setInfoUndangan({ sah: false }));
  }, [undangan]);

  const kirim = async (e: FormEvent) => {
    e.preventDefault();
    setGalat(''); setSukses('');
    if (info.turnstile && !token && !tiket2fa) { setGalat(tx("Tunggu pemeriksaan keamanan selesai.")); return; }
    setProses(true);
    try {
      if (tiket2fa) {
        await api.post('/auth/masuk-2fa', { tiket: tiket2fa, kode: f.kode });
      } else if (mode === 'lupa' && !lewatEmail) {
        const r = await api.post<{ kode: string }>('/auth/pulihkan', { username: f.username, kode: f.pulih, sandi: f.sandi, turnstile: token });
        setKodeBaru({ kode: r.kode, lalu: 'masuk' }); setProses(false); return;
      } else if (mode === 'lupa') {
        await api.post('/auth/lupa', { email: f.email, turnstile: token });
        setSukses(pilih('Kalau email itu terdaftar, tautan untuk membuat sandi baru sudah dikirim. Berlaku 30 menit.', 'If that email is registered, a link to create a new password has been sent. It works for 30 minutes.'));
        ts.current?.reset(); setProses(false); return;
      } else if (mode === 'masuk') {
        const r = await api.post<{ perlu2fa?: boolean; tiket?: string }>('/auth/masuk', { username: f.username, sandi: f.sandi, turnstile: token });
        if (r.perlu2fa && r.tiket) { setTiket2fa(r.tiket); setProses(false); return; }
      } else {
        const r = await api.post<{ masuk: boolean; kode: string }>('/auth/daftar', { nama: f.nama, email: f.email, username: f.username, sandi: f.sandi, kode_setup: f.kode_setup, undangan, turnstile: token });
        setKodeBaru({ kode: r.kode, lalu: r.masuk ? 'aplikasi' : 'masuk' }); setProses(false); return;
      }
      await masukAplikasi();
    } catch (err) {
      setGalat((err as Error).message);
      ts.current?.reset();
      setProses(false);
    }
  };
  const masukAplikasi = async () => {
    await queryClient.invalidateQueries({ queryKey: ['saya'] });
    pindah(['/masuk', '/daftar'].includes(lokasi.pathname) ? '/' : lokasi.pathname + (lokasi.pathname === '/langganan' ? lokasi.search : ''), { replace: true });
  };
  const setelahKode = () => {
    if (kodeBaru?.lalu === 'aplikasi') { void masukAplikasi(); return; }
    setSukses(mode === 'lupa' ? pilih('Kata sandi baru tersimpan. Silakan masuk.', 'Your new password is saved. Please sign in.') : tx("Pendaftaran terkirim. Akun aktif setelah disetujui admin."));
    setKodeBaru(null); setMode('masuk'); setF((x) => ({ ...x, sandi: '', pulih: '' })); setToken('');
  };

  const kontak = tautanKontak(info.jual?.kontak ?? '', pilih(`Halo, saya lupa kata sandi Tempa. Username saya: ${f.username}`, `Hello, I forgot my Tempa password. My username: ${f.username}`));
  const bolehDaftar = info.perluSetup || Boolean(undangan) || info.modePendaftaran !== 'undangan';
  const judul = kodeBaru ? pilih('Simpan kode pemulihan', 'Save your recovery code') : tiket2fa ? tx("Verifikasi 2 langkah") : info.perluSetup ? tx("Siapkan admin pertama") : mode === 'lupa' ? pilih('Lupa kata sandi', 'Forgot password') : mode === 'masuk' ? tx("Selamat datang kembali") : tx("Buat akun Tempa");

  return (
    <div className="relative min-h-dvh overflow-hidden bg-gradient-to-br from-kanvas via-aksen-50/60 to-amber-50">
      <LatarBara />
      {!info.perluSetup && <Link to="/" className="absolute left-4 top-4 z-10 flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-stone-600 hover:text-stone-900"><ArrowLeft className="size-4" />{tx("Halaman depan")}</Link>}
      <div className="absolute right-4 top-4 z-10"><PemilihBahasa /></div>
      <div className="relative mx-auto grid min-h-dvh max-w-6xl items-center gap-10 px-5 pb-10 pt-20 lg:py-10 lg:grid-cols-[1.1fr_1fr]">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ ...pegas, delay: 0.05 }} className="hidden lg:block">
          <div className="mb-6 flex items-center gap-3">
            <Logo className="size-12" />
            <div><div className="text-2xl font-extrabold tracking-tight text-stone-900">Tempa</div><div className="text-sm font-medium text-stone-500">{tx("Bengkel skill coding from scratch")}</div></div>
          </div>
          <h1 className="max-w-lg text-[44px] font-extrabold leading-[1.05] tracking-tight text-stone-900">{tx("Tetap")}{" "}<span className="bg-gradient-to-r from-aksen-500 to-rose-500 bg-clip-text text-transparent">vibe coding</span>{tx(", tapi fondasinya tetap tajam.")}</h1>
          <p className="mt-4 max-w-md text-[17px] text-stone-600">{tx("Tantangan bertier Python, JavaScript, R, SQL, dan SPARQL dengan kasus nyata: object detection, remote sensing, deep learning, MCP, dan simulasi mobil otonom.")}</p>
          <IlustrasiLandasan className="mt-4 w-full max-w-md" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={pegas} className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center gap-3 lg:hidden"><Logo className="size-11" /><div className="text-2xl font-extrabold text-stone-900">Tempa</div></div>
          <div className="rounded-[28px] border border-permukaan/70 bg-permukaan/85 p-7 shadow-melayang backdrop-blur-xl">
            <AnimatePresence mode="wait">
              <motion.div key={judul} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
                <h2 className="text-2xl font-extrabold tracking-tight text-stone-900">{judul}</h2>
                <p className="mt-1 text-sm text-stone-500">
                  {kodeBaru ? (kodeBaru.lalu === 'masuk' && mode === 'lupa' ? pilih('Kata sandimu sudah diganti. Kode lama tidak berlaku lagi.', 'Your password has been changed. The old code no longer works.') : pilih('Akunmu sudah dibuat.', 'Your account has been created.')) : tiket2fa ? tx("Masukkan 6 angka dari aplikasi autentikator di HP Anda.")
                    : info.perluSetup ? tx("Akun pertama otomatis menjadi admin.")
                    : infoUndangan?.sah ? `Anda diundang sebagai ${infoUndangan.peran}${infoUndangan.untuk ? ` (${infoUndangan.untuk})` : ''}.`
                    : mode === 'lupa' ? lewatEmail ? pilih('Masukkan email akunmu.', 'Enter your account email.') : pilih('Pakai kode pemulihan yang kamu simpan saat mendaftar.', 'Use the recovery code you saved when you signed up.') : mode === 'masuk' ? tx("Lanjutkan latihan dari titik terakhir.") : info.modePendaftaran === 'persetujuan' ? tx("Akun aktif setelah disetujui admin.") : tx("Mulai menempa skill hari ini.")}
                </p>
              </motion.div>
            </AnimatePresence>

            {!kodeBaru && !tiket2fa && !info.perluSetup && bolehDaftar && (
              <div className="mt-5"><Segmen id="mode-masuk" nilai={mode} ubah={(m) => { setMode(m); setGalat(''); }} opsi={[{ nilai: 'masuk' as Mode, label: tx("Masuk") }, { nilai: 'daftar' as Mode, label: tx("Daftar") }]} /></div>
            )}
            {undangan && infoUndangan && !infoUndangan.sah && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{tx("Tautan undangan tidak berlaku (sudah dipakai, dibatalkan, atau lewat 72 jam).")}</p>}

            {kodeBaru && <div className="mt-5"><KodePulih kode={kodeBaru.kode} username={f.username} lanjut={setelahKode} /></div>}
            {!kodeBaru && <form onSubmit={kirim} className="mt-5 space-y-4">
              <AnimatePresence mode="popLayout" initial={false}>
                {tiket2fa ? (
                  <motion.div key="2fa" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <Kolom label={tx("Kode 6 angka")}><Masukan autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={7} value={f.kode} onChange={set('kode')} className="text-center text-2xl font-bold tracking-[0.4em]" /></Kolom>
                  </motion.div>
                ) : (
                  <motion.div key={mode} layout initial={{ opacity: 0, x: mode === 'daftar' ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                    {mode === 'daftar' && <Kolom label={tx("Nama lengkap")} wajib><Masukan value={f.nama} onChange={set('nama')} autoComplete="name" maxLength={100} required /></Kolom>}
                    {((mode === 'lupa' && lewatEmail) || (mode === 'daftar' && !info.perluSetup)) && <Kolom label="Email" wajib={mode === 'lupa' || !undangan} petunjuk={mode === 'daftar' ? pilih('Untuk memulihkan akun dan bukti pembayaran.', 'For account recovery and payment receipts.') : undefined}><Masukan type="email" value={f.email} onChange={set('email')} autoComplete="email" maxLength={160} required={mode === 'lupa' || !undangan} /></Kolom>}
                    {!(mode === 'lupa' && lewatEmail) && <><Kolom label="Username" wajib><Masukan value={f.username} onChange={set('username')} autoComplete="username" maxLength={30} required autoFocus={mode === 'masuk'} /></Kolom>
                    {mode === 'lupa' && <Kolom label={pilih('Kode pemulihan', 'Recovery code')} wajib><Masukan value={f.pulih} onChange={set('pulih')} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={40} required placeholder="XXXXX-XXXXX-XXXXX-XXXXX" className="font-mono" /></Kolom>}
                    <Kolom label={mode === 'lupa' ? pilih('Kata sandi baru', 'New password') : tx("Kata sandi")} wajib petunjuk={mode === 'daftar' || mode === 'lupa' ? `Minimal ${info.perluSetup ? 12 : 8} karakter, hindari sandi umum.` : undefined}>
                      <div className="relative">
                        <Masukan type={lihatSandi ? 'text' : 'password'} value={f.sandi} onChange={set('sandi')} autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'} maxLength={128} required className="pr-11" />
                        <button type="button" onClick={() => setLihatSandi((v) => !v)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-stone-400 hover:text-stone-700" aria-label={lihatSandi ? tx("Sembunyikan sandi") : tx("Tampilkan sandi")}>
                          {lihatSandi ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                        </button>
                      </div>
                    </Kolom>
                    </>}
                    {mode === 'daftar' && info.perluKodeSetup && (
                      <Kolom label={tx("Kode setup")} wajib petunjuk={tx("Ada di Railway → Variables → SETUP_TOKEN.")}><Masukan value={f.kode_setup} onChange={set('kode_setup')} autoComplete="off" required /></Kolom>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {info.turnstile && !tiket2fa && <Turnstile ref={ts} kunciSitus={info.turnstile} aksi={mode} onToken={setToken} />}

              <AnimatePresence>
                {galat && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto', x: [0, -8, 8, -4, 4, 0] }} exit={{ opacity: 0, height: 0 }} className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-700" role="alert">{galat}</motion.p>}
                {sukses && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-medium text-emerald-700">{sukses}</motion.p>}
              </AnimatePresence>

              <Tombol type="submit" besar memuat={proses} className="w-full" ikon={tiket2fa || mode === 'lupa' ? <KeyRound className="size-4" /> : mode === 'masuk' ? <LogIn className="size-4" /> : <UserPlus className="size-4" />}>
                {tiket2fa ? tx("Verifikasi") : mode === 'lupa' ? (lewatEmail ? pilih('Kirim tautan', 'Send the link') : pilih('Ganti kata sandi', 'Change password')) : mode === 'masuk' ? tx("Masuk") : info.perluSetup ? tx("Buat akun admin") : tx("Daftar")}
              </Tombol>
              {!tiket2fa && mode === 'masuk' && !info.perluSetup && <button type="button" onClick={() => { setMode('lupa'); setGalat(''); setSukses(''); }} className="mx-auto block min-h-11 text-sm font-semibold text-stone-600 underline">{pilih('Lupa kata sandi?', 'Forgot your password?')}</button>}
              {mode === 'lupa' && !tiket2fa && <div translate="no" className="space-y-1 text-center text-sm text-stone-600">
                {info.lupaSandi && <button type="button" className="min-h-11 font-semibold underline" onClick={() => { setLewatEmail((v) => !v); setGalat(''); setSukses(''); }}>{lewatEmail ? pilih('Pakai kode pemulihan', 'Use a recovery code') : pilih('Kirim tautan ke email saja', 'Email me a link instead')}</button>}
                <p>{pilih('Kodenya hilang? Minta admin membuatkan tautan ganti sandi', 'Lost the code? Ask the admin for a password link')}{kontak ? <>: <a className="font-semibold underline" href={kontak.url} target="_blank" rel="noopener noreferrer">{kontak.jenis === 'wa' ? `WhatsApp ${kontak.tampil}` : kontak.tampil}</a></> : '.'}</p>
                <button type="button" className="min-h-11 font-semibold underline" onClick={() => { setMode('masuk'); setLewatEmail(false); setGalat(''); setSukses(''); }}>{pilih('Kembali ke halaman masuk', 'Back to sign in')}</button>
              </div>}
              {!tiket2fa && mode === 'daftar' && !info.perluSetup && <p translate="no" className="text-center text-xs text-stone-500">{pilih('Dengan mendaftar kamu menyetujui ', 'By signing up you agree to the ')}<Link className="underline" to="/syarat">{pilih('syarat layanan', 'terms')}</Link>{pilih(' dan ', ' and ')}<Link className="underline" to="/privasi">{pilih('kebijakan privasi', 'privacy policy')}</Link>.</p>}
              {tiket2fa && <button type="button" onClick={() => { setTiket2fa(null); setF({ ...f, kode: '' }); }} className="mx-auto flex items-center gap-1 text-sm font-semibold text-stone-500 hover:text-stone-800"><ArrowLeft className="size-4" />{" "}{tx("Kembali")}</button>}
            </form>}
            <p className={cx('mt-5 flex items-center justify-center gap-1.5 text-xs text-stone-400')}><ShieldCheck className="size-3.5" />{" "}{tx("Sesi terenkripsi · dilindungi CAPTCHA & pembatas percobaan")}</p>
          </div>
          <Kredit className="mt-6" />
        </motion.div>
      </div>
    </div>
  );
}
