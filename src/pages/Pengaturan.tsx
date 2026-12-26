/** Pengaturan: akun & keamanan, perayaan, data progres, dan (admin) pengguna, undangan, keamanan. */
import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router';
import { NAMA_VARIAN, VARIAN } from '../../shared/paket.ts';
import { useFitur, useSaya } from '../lib/hooks';
import { AnimatePresence, motion } from 'motion/react';
import { Copy, Download, KeyRound, Laptop, Link2, LogOut, PartyPopper, Play, ShieldCheck, Trash2, Upload, UserCheck, Volume2 } from 'lucide-react';
import { api } from '../lib/api';
import { useBelajar } from '../lib/belajar';
import { useUmpan } from '../components/umpan';
import { useRayakan } from '../perayaan/Perayaan';
import { GAYA } from '../perayaan/konfigurasi';
import { bersihkan, gabungkan, progresKosong, type GayaPerayaan } from '../../shared/progres.ts';
import type { Pengguna, Sesi } from '../lib/types';
import { Avatar, JudulHalaman, Kolom, Label, Masukan, MasukanSandi, Pilihan, Saklar, Segmen, Tab, Tombol, cx, pegas } from '../components/ui';
import { relatif, waktu } from '../lib/format';
import { PanelTampilan } from '../components/PemilihTampilan';
import { PanelBahasa } from '../components/PemilihBahasa';
import { pilih, tx } from '../lib/bahasa';
import { Penjualan } from './Penjualan';
import { KodePulih } from '../components/KodePulih';

type TabNama = 'akun' | 'tampilan' | 'perayaan' | 'data' | 'pengguna' | 'undangan' | 'keamanan' | 'penjualan';

export function Pengaturan({ pengguna }: { pengguna: Pengguna }) {
  const [tab, setTab] = useState<TabNama>('akun');
  const admin = pengguna.peran === 'admin';
  const fitur = useFitur();
  return (
    <div>
      <JudulHalaman judul={tx("Pengaturan")} sub={tx("Akun, keamanan, tampilan, animasi perayaan, dan data progres.")} />
      <div className="mb-6"><Tab id="tab-pengaturan" nilai={tab} ubah={setTab} opsi={[
        { nilai: 'akun', label: tx("Akun & keamanan") }, { nilai: 'tampilan', label: tx("Tampilan") }, { nilai: 'perayaan', label: tx("Perayaan") }, { nilai: 'data', label: tx("Data progres") },
        ...(admin ? [
          { nilai: 'penjualan' as const, label: pilih('Penjualan', 'Sales') },
          ...(fitur('kelola_pengguna') ? [{ nilai: 'pengguna' as const, label: tx("Pengguna") }] : []),
          ...(fitur('undangan') ? [{ nilai: 'undangan' as const, label: tx("Undangan & pendaftaran") }] : []),
          ...(fitur('log_keamanan') ? [{ nilai: 'keamanan' as const, label: tx("Log keamanan") }] : []),
        ] : []),
      ]} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
          {tab === 'akun' && <><Akun pengguna={pengguna} />{!pengguna.lewat && <div className="mt-5 max-w-2xl"><KodeAkun username={pengguna.username} /></div>}</>}
          {tab === 'tampilan' && <div className="kartu max-w-3xl p-6"><h2 className="mb-1 text-lg font-extrabold text-stone-900">{tx("Tampilan")}</h2><p className="mb-5 text-sm text-stone-500">{tx("Pilih mode terang, gelap, atau ikuti sistem, lalu palet warna favoritmu.")}</p><PanelTampilan besar /><div className="mt-6 border-t border-stone-200/70 pt-5"><PanelBahasa /></div></div>}
          {tab === 'perayaan' && <Perayaan />}
          {tab === 'data' && <><Data /><AkunSaya pengguna={pengguna} /></>}
          {tab === 'penjualan' && <Penjualan />}
          {tab === 'pengguna' && <DaftarPengguna saya={pengguna} />}
          {tab === 'undangan' && <Undangan />}
          {tab === 'keamanan' && <LogKeamanan />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------------- Akun ---------------- */
function Akun({ pengguna }: { pengguna: Pengguna }) {
  const { beritahu, konfirmasi } = useUmpan();
  const qc = useQueryClient();
  const jual = useSaya().data?.jual?.mode;
  const [sandi, setSandi] = useState({ lama: '', baru: '' });
  const ganti = useMutation({ mutationFn: () => api.post('/akun/ganti-sandi', sandi), onSuccess: () => { beritahu('sukses', tx("Kata sandi diganti. Perangkat lain sudah dikeluarkan.")); setSandi({ lama: '', baru: '' }); }, onError: (e) => beritahu('galat', e.message) });
  const sesi = useQuery({ queryKey: ['sesi-saya'], queryFn: () => api.get<Sesi[]>('/akun/sesi') });
  const [qr, setQr] = useState<{ qr: string; rahasia: string } | null>(null);
  const [kode, setKode] = useState('');
  const [sandiMati, setSandiMati] = useState('');
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="kartu p-6">
        <div className="flex items-center gap-4"><Avatar besar nama={pengguna.nama} /><div><div className="text-lg font-extrabold" translate="no">{pengguna.nama}</div><div className="text-sm text-stone-500">@{pengguna.username} · <span className="capitalize">{pengguna.peran}</span></div></div></div>
        {(jual === 'buka' || pengguna.langganan_sampai) && <Link translate="no" to="/langganan" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-aksen-700 underline">{pilih('Langganan dan pembayaran', 'Subscription and payments')}</Link>}
        {pengguna.lewat ? <p className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{tx("Sesi ini dibuka dari Master Admin. Kata sandi dan verifikasi 2 langkah hanya bisa diubah oleh pemilik akun.")}</p> : (
        <form className="mt-6 space-y-3" onSubmit={(e) => { e.preventDefault(); ganti.mutate(); }}>
          <h3 className="flex items-center gap-2 font-bold"><KeyRound className="size-4 text-aksen-500" />{" "}{tx("Ganti kata sandi")}</h3>
          <Kolom label={tx("Kata sandi lama")}><MasukanSandi autoComplete="current-password" value={sandi.lama} onChange={(e) => setSandi({ ...sandi, lama: e.target.value })} required /></Kolom>
          <Kolom label={tx("Kata sandi baru")} petunjuk={`Minimal ${pengguna.peran === 'admin' ? 12 : 8} karakter.`}><MasukanSandi autoComplete="new-password" value={sandi.baru} onChange={(e) => setSandi({ ...sandi, baru: e.target.value })} required /></Kolom>
          <Tombol type="submit" memuat={ganti.isPending}>{tx("Simpan sandi baru")}</Tombol>
        </form>)}
      </div>
      <div className="kartu p-6">
        <h3 className="flex items-center gap-2 font-bold"><ShieldCheck className="size-4 text-aksen-500" />{" "}{tx("Verifikasi 2 langkah")}</h3>
        <p className="mt-1 text-sm text-stone-500">{tx("Kode 6 angka dari Google/Microsoft Authenticator setiap kali masuk. Sangat disarankan untuk admin.")}</p>
        {pengguna.totp_aktif ? (
          <div className="mt-4 space-y-3"><Label warna="hijau">{tx("Aktif")}</Label>
            <div className="flex gap-2"><MasukanSandi autoComplete="current-password" placeholder={tx("Kata sandi untuk mematikan")} value={sandiMati} onChange={(e) => setSandiMati(e.target.value)} />
            <Tombol varian="kedua" disabled={!sandiMati} onClick={async () => { try { await api.post('/akun/2fa/matikan', { sandi: sandiMati }); setSandiMati(''); beritahu('info', tx("Verifikasi 2 langkah dimatikan.")); qc.invalidateQueries({ queryKey: ['saya'] }); } catch (e) { beritahu('galat', (e as Error).message); } }}>{tx("Matikan")}</Tombol></div></div>
        ) : qr ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-4 flex flex-wrap items-start gap-4">
            <img src={qr.qr} alt={tx("Kode QR autentikator")} className="size-40 rounded-2xl border border-stone-200" />
            <div className="min-w-0 flex-1 space-y-3">
              <p className="text-xs text-stone-500">{tx("Pindai dengan aplikasi autentikator, atau masukkan kode:")}{" "}<code className="kode-inline break-all">{qr.rahasia}</code></p>
              <Masukan inputMode="numeric" maxLength={7} placeholder={tx("6 angka")} value={kode} onChange={(e) => setKode(e.target.value)} className="text-center text-lg font-bold tracking-[0.3em]" />
              <Tombol onClick={async () => { try { await api.post('/akun/2fa/aktifkan', { kode }); beritahu('sukses', tx("Verifikasi 2 langkah aktif.")); setQr(null); qc.invalidateQueries({ queryKey: ['saya'] }); } catch (e) { beritahu('galat', (e as Error).message); } }}>{tx("Aktifkan")}</Tombol>
            </div>
          </motion.div>
        ) : <Tombol varian="lembut" className="mt-4" onClick={async () => { try { setQr(await api.post('/akun/2fa/mulai')); } catch (e) { beritahu('galat', (e as Error).message); } }}>{tx("Mulai aktifkan")}</Tombol>}

        <h3 className="mt-7 flex items-center gap-2 font-bold"><Laptop className="size-4 text-aksen-500" />{" "}{tx("Perangkat yang sedang masuk")}</h3>
        <ul className="mt-3 space-y-2">
          <AnimatePresence>{sesi.data?.map((s) => (
            <motion.li key={s.id} layout exit={{ opacity: 0, x: 30 }} className="flex items-center gap-3 rounded-2xl border border-stone-200 p-3 text-sm">
              <Laptop className="size-4 text-stone-400" />
              <div className="min-w-0 flex-1"><div className="font-semibold">{s.perangkat} {s.ini && <Label warna="aksen">{tx("ini")}</Label>}</div><div className="text-xs text-stone-400">{tx("aktif")}{" "}{relatif(s.terakhir_aktif)} · {s.ip}</div></div>
              {!s.ini && <button onClick={async () => { await api.del(`/akun/sesi/${s.id}`); sesi.refetch(); }} className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600" aria-label={tx("Keluarkan perangkat")}><LogOut className="size-4" /></button>}
            </motion.li>
          ))}</AnimatePresence>
        </ul>
        <Tombol varian="kedua" kecil className="mt-3" onClick={async () => { if (await konfirmasi({ judul: tx("Keluar dari semua perangkat lain?"), tombol: tx("Keluarkan") })) { await api.post('/akun/sesi/keluar-lain'); sesi.refetch(); beritahu('sukses', tx("Perangkat lain dikeluarkan.")); } }}>{tx("Keluar dari perangkat lain")}</Tombol>
      </div>
    </div>
  );
}

/* ---------------- Perayaan ---------------- */
function Perayaan() {
  const { progres, ubah } = useBelajar();
  const rayakan = useRayakan();
  const p = progres.perayaan;
  const set = (fn: (x: typeof p) => void) => ubah((g) => fn(g.perayaan));
  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
      <div className="kartu p-6">
        <h3 className="flex items-center gap-2 text-lg font-extrabold"><PartyPopper className="size-5 text-aksen-500" />{" "}{tx("Animasi saat tantangan selesai")}</h3>
        <p className="mt-1 text-sm text-stone-500">{tx("Muncul saat semua tes lulus, saat rekor pribadi naik, dan saat lencana sebuah tier didapat.")}</p>
        <div className="mt-5 space-y-4">
          <Saklar aktif={p.aktif} ubah={(v) => set((x) => { x.aktif = v; })} label={tx("Aktifkan perayaan")} />
          <Saklar aktif={p.rekor} ubah={(v) => set((x) => { x.rekor = v; })} label={tx("Rayakan juga rekor pribadi")} keterangan={tx("Banner kecil saat skor terbaik naik walau belum lulus semua tes.")} />
          <Saklar aktif={p.suara} ubah={(v) => set((x) => { x.suara = v; })} label={<span className="flex items-center gap-1.5"><Volume2 className="size-4" />{" "}{tx("Efek suara denting landasan")}</span>} />
        </div>
        <div className="mt-6 text-[13px] font-semibold text-stone-600">{tx("Gaya")}</div>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {(Object.keys(GAYA) as GayaPerayaan[]).map((g) => (
            <motion.button key={g} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} transition={pegas} onClick={() => set((x) => { x.gaya = g; })}
              className={cx('relative rounded-2xl border-2 p-4 text-left', p.gaya === g ? 'border-aksen-500 bg-aksen-50' : 'border-stone-200 bg-permukaan hover:border-stone-300')}>
              {p.gaya === g && <motion.span layoutId="gaya-pilih" transition={pegas} className="absolute right-3 top-3 size-2.5 rounded-full bg-aksen-500" />}
              <div className="flex gap-1">{GAYA[g].warna.slice(0, 5).map((w) => <span key={w} className="size-3 rounded-full" style={{ background: w }} />)}</div>
              <div className="mt-2 font-bold text-stone-800">{tx(GAYA[g].nama)}</div>
              <div className="text-xs text-stone-500">{tx(GAYA[g].deskripsi)}</div>
            </motion.button>
          ))}
        </div>
        <div className="mt-6 text-[13px] font-semibold text-stone-600">{tx("Intensitas")}</div>
        <div className="mt-2"><Segmen id="intensitas" nilai={p.intensitas} ubah={(v) => set((x) => { x.intensitas = v; })} opsi={[{ nilai: 1, label: tx("Lembut") }, { nilai: 2, label: tx("Sedang") }, { nilai: 3, label: tx("Meriah") }]} /></div>
      </div>
      <div className="kartu flex flex-col gap-3 p-6">
        <h3 className="text-lg font-extrabold">{tx("Pratinjau")}</h3>
        <p className="text-sm text-stone-500">{tx("Coba setiap jenis perayaan dengan pengaturan di samping.")}</p>
        <Tombol ikon={<Play className="size-4" />} onClick={() => rayakan({ jenis: 'lulus', judul: 'IoU & NMS class-aware untuk deteksi kapal', skor: 350, maks: 350, tier: 3, pengaturan: { ...p, aktif: true } })}>{tx("Semua tes lulus")}</Tombol>
        <Tombol varian="kedua" onClick={() => rayakan({ jenis: 'rekor', judul: 'Autopilot 3', skor: 280, sebelumnya: 140, pengaturan: { ...p, aktif: true } })}>{tx("Rekor pribadi")}</Tombol>
        <Tombol varian="gelap" onClick={() => rayakan({ jenis: 'tier', judul: '', tier: 3, pengaturan: { ...p, aktif: true } })}>{tx("Lencana tier didapat")}</Tombol>
        <p className="mt-auto rounded-xl bg-stone-50 p-3 text-xs text-stone-500">{tx("Untuk developer: gaya, warna, teks, durasi, dan jumlah partikel diatur di")}{" "}<code className="kode-inline">src/perayaan/konfigurasi.ts</code>{tx("; panggil")}{" "}<code className="kode-inline">useRayakan()</code>{" "}{tx("dari komponen mana pun.")}</p>
      </div>
    </div>
  );
}

/* ---------------- Data ---------------- */
function Data() {
  const { progres, ganti } = useBelajar();
  const { beritahu, konfirmasi } = useUmpan();
  const file = useRef<HTMLInputElement>(null);
  return (
    <div className="kartu max-w-2xl p-6">
      <h3 className="text-lg font-extrabold">{tx("Data progres")}</h3>
      <p className="mt-1 text-sm text-stone-500">{tx("Progres tersinkron otomatis ke server. Ekspor untuk cadangan pribadi, atau impor dari Tempa versi lama (file JSON digabung, skor terbaik dipertahankan).")}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Tombol varian="kedua" ikon={<Download className="size-4" />} onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(progres, null, 2)], { type: 'application/json' })); a.download = `tempa-progres-${new Date().toISOString().slice(0, 10)}.json`; a.click(); }}>{tx("Ekspor JSON")}</Tombol>
        <Tombol varian="kedua" ikon={<Upload className="size-4" />} onClick={() => file.current?.click()}>{tx("Impor JSON")}</Tombol>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={async (e) => {
          const f = e.target.files?.[0]; e.target.value = '';
          if (!f) return;
          if (f.size > 512 * 1024) { beritahu('galat', tx("File terlalu besar (maks. 512 KB).")); return; }
          try {
            const mentah = JSON.parse(await f.text(), (k, v) => (k === '__proto__' || k === 'constructor' ? undefined : v));
            // dukung format v1 (best/attempts/days)
            const v1 = mentah && mentah.best ? { terbaik: mentah.best, percobaan: mentah.attempts, hari: mentah.days, petunjuk: mentah.hints, solusiDibuka: mentah.revealed } : mentah;
            ganti(gabungkan(progres, bersihkan(v1)));
            beritahu('sukses', tx("Progres diimpor dan digabung."));
          } catch { beritahu('galat', tx("File bukan JSON yang valid.")); }
        }} />
        <Tombol varian="bahaya" ikon={<Trash2 className="size-4" />} onClick={async () => { if (await konfirmasi({ judul: tx("Hapus semua progres?"), pesan: tx("Skor, riwayat, dan hasil tes penempatan akan dihapus permanen. Ekspor dulu bila perlu."), tombol: tx("Hapus semua"), bahaya: true })) { await api.del('/progres'); ganti(progresKosong()); beritahu('info', tx("Progres dihapus.")); } }}>{tx("Hapus semua progres")}</Tombol>
      </div>
    </div>
  );
}

function KodeAkun({ username }: { username: string }) {
  const { beritahu } = useUmpan();
  const qc = useQueryClient();
  const punya = useSaya().data?.punyaKode;
  const [sandi, setSandi] = useState(''), [kode, setKode] = useState('');
  return (
    <div translate="no" className="kartu p-6">
      <h3 className="text-lg font-extrabold">{pilih('Kode pemulihan', 'Recovery code')}</h3>
      {kode ? <div className="mt-2"><KodePulih kode={kode} username={username} lanjut={() => { setKode(''); void qc.invalidateQueries({ queryKey: ['saya'] }); }} /></div> : (
        <form className="mt-1 space-y-3" onSubmit={async (e) => { e.preventDefault(); try { setKode((await api.post<{ kode: string }>('/akun/kode-pemulihan', { sandi })).kode); setSandi(''); } catch (x) { beritahu('galat', (x as Error).message); } }}>
          <p className="text-sm text-stone-600">{punya ? pilih('Kamu sudah punya kode. Kalau kodenya hilang, buat yang baru. Kode lama langsung tidak berlaku.', 'You already have a code. If you lost it, create a new one. The old code stops working right away.') : pilih('Kamu belum punya kode. Tanpa kode ini, hanya admin yang bisa membantu saat kamu lupa kata sandi.', 'You do not have a code yet. Without it, only the admin can help if you forget your password.')}</p>
          <Kolom label={pilih('Kata sandi', 'Password')}><MasukanSandi autoComplete="current-password" required value={sandi} onChange={(e) => setSandi(e.target.value)} /></Kolom>
          <Tombol type="submit">{punya ? pilih('Buat kode baru', 'Create a new code') : pilih('Buat kode', 'Create a code')}</Tombol>
        </form>
      )}
    </div>
  );
}

/* ---------------- Email, salinan data, hapus akun ---------------- */
function AkunSaya({ pengguna }: { pengguna: Pengguna }) {
  const { beritahu, konfirmasi } = useUmpan();
  const qc = useQueryClient();
  const [nama, setNama] = useState(pengguna.nama);
  const [email, setEmail] = useState(pengguna.email ?? ''), [sandi, setSandi] = useState(''), [sandiHapus, setSandiHapus] = useState('');
  if (pengguna.lewat) return null;
  return (
    <div translate="no" className="mt-5 grid max-w-2xl gap-5">
      <form className="kartu space-y-3 p-6" onSubmit={async (e) => { e.preventDefault(); try { await api.put('/akun/nama', { nama }); beritahu('sukses', pilih('Nama disimpan.', 'Name saved.')); void qc.invalidateQueries({ queryKey: ['saya'] }); } catch (x) { beritahu('galat', (x as Error).message); } }}>
        <h3 className="text-lg font-extrabold">{pilih('Nama lengkap', 'Full name')}</h3>
        <p className="text-sm text-stone-600">{pilih('Nama ini yang tercetak di sertifikat.', 'This is the name printed on your certificate.')}</p>
        <Kolom label={pilih('Nama', 'Name')}><Masukan autoComplete="name" required minLength={2} maxLength={80} value={nama} onChange={(e) => setNama(e.target.value)} /></Kolom>
        <Tombol type="submit">{pilih('Simpan nama', 'Save name')}</Tombol>
      </form>
      <form className="kartu space-y-3 p-6" onSubmit={async (e) => { e.preventDefault(); try { await api.put('/akun/email', { email, sandi }); setSandi(''); beritahu('sukses', pilih('Email disimpan.', 'Email saved.')); void qc.invalidateQueries({ queryKey: ['saya'] }); } catch (x) { beritahu('galat', (x as Error).message); } }}>
        <h3 className="text-lg font-extrabold">{pilih('Email akun', 'Account email')}</h3>
        <p className="text-sm text-stone-600">{pilih('Dipakai untuk memulihkan akun dan mengirim bukti pembayaran.', 'Used to recover your account and send payment receipts.')}</p>
        <Kolom label="Email"><Masukan type="email" autoComplete="email" maxLength={160} required value={email} onChange={(e) => setEmail(e.target.value)} /></Kolom>
        <Kolom label={pilih('Kata sandi', 'Password')}><MasukanSandi autoComplete="current-password" required value={sandi} onChange={(e) => setSandi(e.target.value)} /></Kolom>
        <Tombol type="submit">{pilih('Simpan email', 'Save email')}</Tombol>
      </form>
      <div className="kartu p-6">
        <h3 className="text-lg font-extrabold">{pilih('Salinan semua datamu', 'A copy of all your data')}</h3>
        <p className="mt-1 text-sm text-stone-600">{pilih('Berisi data akun, progres, sesi, catatan masuk, dan pesanan.', 'Includes account details, progress, sessions, sign-in log, and orders.')}</p>
        <a className="mt-3 inline-block" href="/api/akun/unduh"><Tombol varian="kedua" ikon={<Download className="size-4" />}>{pilih('Unduh data saya', 'Download my data')}</Tombol></a>
      </div>
      {pengguna.peran !== 'admin' && (
        <form className="kartu space-y-3 p-6" onSubmit={async (e) => {
          e.preventDefault();
          if (!(await konfirmasi({ judul: pilih('Hapus akun ini?', 'Delete this account?'), pesan: pilih('Akun, progres, dan sisa masa langganan hilang permanen.', 'Your account, progress, and remaining subscription time are gone for good.'), tombol: pilih('Hapus akun', 'Delete account'), bahaya: true }))) return;
          try { await api.post('/akun/hapus', { sandi: sandiHapus }); location.replace('/'); } catch (x) { beritahu('galat', (x as Error).message); }
        }}>
          <h3 className="text-lg font-extrabold">{pilih('Hapus akun', 'Delete account')}</h3>
          <Kolom label={pilih('Kata sandi', 'Password')}><MasukanSandi autoComplete="current-password" required value={sandiHapus} onChange={(e) => setSandiHapus(e.target.value)} /></Kolom>
          <Tombol type="submit" varian="bahaya" ikon={<Trash2 className="size-4" />}>{pilih('Hapus akun', 'Delete account')}</Tombol>
        </form>
      )}
    </div>
  );
}

const OPSI_PERAN = [
  { nilai: 'pelajar' as const, label: 'Pelajar', keterangan: 'Mengerjakan tantangan' },
  { nilai: 'mentor' as const, label: 'Mentor', keterangan: 'Bisa melihat halaman Tim' },
  { nilai: 'admin' as const, label: 'Admin', keterangan: 'Kelola pengguna & keamanan' },
];
type NilaiPeran = (typeof OPSI_PERAN)[number]['nilai'];

/* ---------------- Admin: pengguna ---------------- */
type BarisPengguna = { id: number; username: string; nama: string; peran: string; status: string; totp_aktif: number; dibuat: string; email: string | null; organisasi: string | null; langganan_sampai: number | null; reguler_sampai: number | null };
function DaftarPengguna({ saya }: { saya: Pengguna }) {
  const { beritahu, konfirmasi } = useUmpan();
  const q = useQuery({ queryKey: ['admin-pengguna'], queryFn: () => api.get<BarisPengguna[]>('/admin/pengguna') });
  const ubah = async (id: number, isi: Record<string, string>) => { try { await api.put(`/admin/pengguna/${id}`, isi); q.refetch(); beritahu('sukses', tx("Disimpan.")); } catch (e) { beritahu('galat', (e as Error).message); } };
  return (
    <div className="kartu overflow-x-auto">
      <table className="w-full text-sm">
        <thead><tr className="text-left text-xs text-stone-500"><th className="px-5 py-3 font-semibold">{tx("Pengguna")}</th><th className="px-3 py-3 font-semibold">{tx("Peran")}</th><th className="px-3 py-3 font-semibold">Status</th><th className="px-3 py-3 font-semibold">{pilih('Organisasi & paket', 'Organisation & plan')}</th><th className="px-5 py-3 font-semibold">{tx("Aksi")}</th></tr></thead>
        <tbody>
          {q.data?.map((u) => (
            <motion.tr key={u.id} layout className="border-t border-stone-100">
              <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar nama={u.nama} /><div><div className="font-semibold">{u.nama} {u.totp_aktif ? <ShieldCheck className="inline size-3.5 text-emerald-500" /> : null}</div><div className="text-xs text-stone-400">@{u.username}{" "}{tx("· sejak")}{" "}{u.dibuat.slice(0, 10)}</div></div></div></td>
              <td className="px-3 py-3"><Pilihan kecil label={`Peran ${u.nama}`} className="w-32" nilai={u.peran as NilaiPeran} disabled={u.id === saya.id} opsi={OPSI_PERAN} ubah={(v) => ubah(u.id, { peran: v })} /></td>
              <td className="px-3 py-3"><Label warna={u.status === 'aktif' ? 'hijau' : u.status === 'menunggu' ? 'aksen' : 'merah'}>{u.status}</Label></td>
              <td className="px-3 py-3" translate="no"><div className="flex items-center gap-2">
                <input defaultValue={u.organisasi ?? ''} maxLength={80} aria-label={pilih(`Organisasi ${u.nama}`, `Organisation of ${u.nama}`)} placeholder={pilih('Tanpa organisasi', 'No organisation')} className="w-36 rounded-lg border border-stone-200 bg-permukaan px-2 py-1.5 text-xs" onBlur={(e) => { if (e.target.value.trim() !== (u.organisasi ?? '')) void ubah(u.id, { organisasi: e.target.value }); }} />
                {VARIAN.map((v) => <Tombol key={v} kecil varian="kedua" className="shrink-0 whitespace-nowrap" onClick={async () => { const n = pilih(...NAMA_VARIAN[v]), hari = window.prompt(pilih(`Tambah akses ${n} berapa hari?`, `How many days of ${n} access to add?`), '30'); if (!hari) return; try { await api.post(`/admin/akses/${u.id}`, { hari: Number(hari), varian: v }); q.refetch(); beritahu('sukses', tx("Disimpan.")); } catch (e) { beritahu('galat', (e as Error).message); } }}>+ {pilih(...NAMA_VARIAN[v])}</Tombol>)}
                {u.status === 'aktif' && <Tombol kecil varian="kedua" className="shrink-0 whitespace-nowrap" onClick={async () => { if (!(await konfirmasi({ judul: pilih('Buat tautan ganti sandi?', 'Create a password link?'), pesan: pilih(`Pastikan yang meminta benar-benar ${u.nama}, lalu kirim lewat kontak yang kamu kenal. Berlaku 24 jam, sekali pakai.`, `Make sure the request really comes from ${u.nama}, and send it through a contact you know. Works once, for 24 hours.`), tombol: pilih('Buat dan salin', 'Create and copy') }))) return; try { const { token } = await api.post<{ token: string }>(`/admin/pengguna/${u.id}/tautan-sandi`); const t = `${location.origin}/atur-ulang#${token}`; try { await navigator.clipboard.writeText(t); beritahu('sukses', pilih('Tautan disalin.', 'Link copied.')); } catch { window.prompt(pilih('Salin tautan ini:', 'Copy this link:'), t); } } catch (e) { beritahu('galat', (e as Error).message); } }}>{pilih('Tautan sandi', 'Password link')}</Tombol>}
              </div>{([['pro', u.langganan_sampai], ['reguler', u.reguler_sampai]] as const).map(([v, t]) => (t ?? 0) > Date.now() && <div key={v} className="mt-1 text-xs text-emerald-700">{pilih(...NAMA_VARIAN[v])} {pilih('sampai', 'until')} {new Date(t!).toISOString().slice(0, 10)}</div>)}</td>
              <td className="px-5 py-3">{u.id !== saya.id && (u.status === 'aktif'
                ? <Tombol kecil varian="hantu" onClick={() => ubah(u.id, { status: 'nonaktif' })}>{tx("Nonaktifkan")}</Tombol>
                : <Tombol kecil varian="lembut" ikon={<UserCheck className="size-3.5" />} onClick={() => ubah(u.id, { status: 'aktif' })}>{u.status === 'menunggu' ? tx("Setujui") : tx("Aktifkan")}</Tombol>)}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Admin: undangan & pendaftaran ---------------- */
type BarisUndangan = { id: number; peran: string; untuk: string | null; dibuat: string; kedaluwarsa: string; dipakai: string | null; dipakai_oleh: string | null; dibatalkan: string | null };
function Undangan() {
  const { beritahu } = useUmpan();
  const set = useQuery({ queryKey: ['admin-pengaturan'], queryFn: () => api.get<{ mode_pendaftaran: 'undangan' | 'persetujuan' | 'terbuka' }>('/admin/pengaturan') });
  const daftar = useQuery({ queryKey: ['admin-undangan'], queryFn: () => api.get<BarisUndangan[]>('/admin/undangan') });
  const [baru, setBaru] = useState({ peran: 'pelajar', untuk: '', organisasi: '' });
  const [tautan, setTautan] = useState('');
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="kartu p-6">
        <h3 className="text-lg font-extrabold">{tx("Mode pendaftaran")}</h3>
        <div className="mt-4"><Segmen id="mode-daftar" nilai={set.data?.mode_pendaftaran ?? 'undangan'} ubah={async (m) => { await api.put('/admin/pengaturan', { mode_pendaftaran: m }); set.refetch(); beritahu('sukses', tx("Mode pendaftaran diubah.")); }}
          opsi={[{ nilai: 'undangan', label: tx("Hanya undangan") }, { nilai: 'persetujuan', label: tx("Perlu persetujuan") }, { nilai: 'terbuka', label: tx("Terbuka") }]} /></div>
        <p className="mt-3 text-xs text-stone-500">{tx("Undangan: hanya lewat tautan. Persetujuan: siapa pun bisa daftar, aktif setelah disetujui. Terbuka: langsung aktif (tetap dilindungi CAPTCHA & pembatas).")}</p>
        <h3 className="mt-7 text-lg font-extrabold">{tx("Buat tautan undangan")}</h3>
        <div className="mt-3 grid grid-cols-[auto_1fr] gap-3">
          <Pilihan label={tx("Peran undangan")} className="w-36" nilai={baru.peran as NilaiPeran} opsi={OPSI_PERAN} ubah={(v) => setBaru({ ...baru, peran: v })} />
          <Masukan placeholder={tx("Untuk siapa (opsional)")} value={baru.untuk} onChange={(e) => setBaru({ ...baru, untuk: e.target.value })} />
          <Masukan className="col-span-2" translate="no" maxLength={80} placeholder={pilih('Organisasi atau kelas (opsional)', 'Organisation or class (optional)')} value={baru.organisasi} onChange={(e) => setBaru({ ...baru, organisasi: e.target.value })} />
        </div>
        <Tombol className="mt-3" ikon={<Link2 className="size-4" />} onClick={async () => { const r = await api.post<{ token: string }>('/admin/undangan', baru); setTautan(`${location.origin}/?undangan=${r.token}`); daftar.refetch(); }}>{tx("Buat tautan (berlaku 72 jam)")}</Tombol>
        <AnimatePresence>{tautan && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3 flex items-center gap-2 rounded-2xl bg-aksen-50 p-3">
            <code className="min-w-0 flex-1 break-all text-xs text-aksen-900">{tautan}</code>
            <Tombol kecil varian="kedua" ikon={<Copy className="size-3.5" />} onClick={async () => { await navigator.clipboard.writeText(tautan); beritahu('sukses', tx("Tautan disalin.")); }}>{tx("Salin")}</Tombol>
          </motion.div>
        )}</AnimatePresence>
      </div>
      <div className="kartu p-6">
        <h3 className="text-lg font-extrabold">{tx("Riwayat undangan")}</h3>
        <ul className="mt-3 space-y-2">
          {daftar.data?.map((u) => (
            <li key={u.id} className="flex items-center gap-3 rounded-2xl border border-stone-200 p-3 text-sm">
              <div className="min-w-0 flex-1"><div className="font-semibold capitalize">{u.peran} {u.untuk && <span className="font-normal normal-case text-stone-500">· {u.untuk}</span>}</div>
                <div className="text-xs text-stone-400">{u.dipakai ? `dipakai ${u.dipakai_oleh} · ${u.dipakai}` : u.dibatalkan ? 'dibatalkan' : `berlaku sampai ${u.kedaluwarsa}`}</div></div>
              {!u.dipakai && !u.dibatalkan && <Tombol kecil varian="hantu" onClick={async () => { await api.del(`/admin/undangan/${u.id}`); daftar.refetch(); }}>{tx("Batalkan")}</Tombol>}
            </li>
          ))}
          {!daftar.data?.length && <li className="text-sm text-stone-400">{tx("Belum ada undangan.")}</li>}
        </ul>
      </div>
    </div>
  );
}

/* ---------------- Admin: log keamanan ---------------- */
type BarisLog = { id: number; waktu: string; username: string; ip: string; hasil: string };
function LogKeamanan() {
  const sesi = useQuery({ queryKey: ['admin-sesi'], queryFn: () => api.get<Sesi[]>('/admin/sesi') });
  const log = useQuery({ queryKey: ['admin-log'], queryFn: () => api.get<BarisLog[]>('/admin/log-masuk') });
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="kartu p-6">
        <h3 className="text-lg font-extrabold">{tx("Sesi aktif semua pengguna")}</h3>
        <ul className="mt-3 space-y-2">{sesi.data?.map((s) => (
          <li key={s.id} className="flex items-center gap-3 rounded-2xl border border-stone-200 p-3 text-sm">
            <div className="min-w-0 flex-1"><div className="font-semibold">{s.nama} <span className="font-normal text-stone-400">@{s.username}</span></div><div className="text-xs text-stone-400">{s.perangkat} · {s.ip}{" "}{tx("· aktif")}{" "}{relatif(s.terakhir_aktif)}</div></div>
            {!s.ini && <Tombol kecil varian="hantu" onClick={async () => { await api.del(`/admin/sesi/${s.id}`); sesi.refetch(); }}>{tx("Cabut")}</Tombol>}
          </li>
        ))}</ul>
      </div>
      <div className="kartu overflow-hidden">
        <h3 className="px-6 pt-6 text-lg font-extrabold">{tx("Catatan masuk (200 terakhir)")}</h3>
        <div className="mt-3 max-h-[520px] overflow-auto">
          <table className="w-full text-sm"><tbody>{log.data?.map((l) => (
            <tr key={l.id} className="border-t border-stone-100"><td className="whitespace-nowrap px-6 py-2 text-xs text-stone-400">{waktu(l.waktu.replace(' ', 'T'))}</td><td className="px-2 py-2 font-semibold">{l.username}</td><td className="px-2 py-2 text-xs text-stone-500">{l.ip}</td>
              <td className="px-6 py-2"><Label warna={l.hasil.startsWith('berhasil') ? 'hijau' : l.hasil.includes('menunggu') ? 'biru' : 'merah'}>{l.hasil}</Label></td></tr>
          ))}</tbody></table>
        </div>
      </div>
    </div>
  );
}
