/** Pemutar pelajaran Akademi: langkah demi langkah, dengan gerbang interaksi, progres tersinkron, dan perayaan. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, BookMarked, CheckCircle2, Clapperboard, Compass, Footprints, GraduationCap, Hammer, Lightbulb, Lock, Microscope, MonitorPlay, MousePointerClick, Trophy } from 'lucide-react';
import { useBelajar } from '../lib/belajar';
import { JENIS_SOAL, simpanSkorUji, type SkorUji } from '../lib/uji';
import { useRayakan } from '../perayaan/Perayaan';
import { PELAJARAN, pelajaranKursus, type Langkah } from '../../shared/akademi/index.ts';
import { Kosong, Tombol, cx, pegas, Konten } from '../components/ui';
import { LangkahCelah, LangkahCerita, LangkahJelajah, LangkahKuis, LangkahMateri, LangkahRakit } from '../akademi/Langkah';
import { LangkahWalkthrough } from '../akademi/Walkthrough';
import { LangkahLatihan } from '../akademi/Latihan';
import { LangkahBedah } from '../akademi/Bedah';
import { LangkahVisual } from '../akademi/visual';
import { KonteksLabel, KonteksPemeran } from '../akademi/umum';
import { tx } from '../lib/bahasa';
import { useIsi } from '../lib/isi';
import { MemuatIsi, Terkunci } from '../components/Terkunci';

const IKON: Record<Langkah['jenis'], typeof BookMarked> = {
  cerita: BookMarked, materi: Lightbulb, walkthrough: Clapperboard, rakit: Footprints, kuis: MousePointerClick, celah: MousePointerClick, jelajah: Compass, latihan: Hammer, visual: MonitorPlay, bedah: Microscope,
};
const NAMA: Record<Langkah['jenis'], string> = {
  cerita: 'Cerita', materi: 'Materi', walkthrough: 'Walkthrough', rakit: 'Rakit triple', kuis: 'Kuis', celah: 'Isi celah', jelajah: 'Jelajah graf', latihan: 'Latihan kode', visual: 'Visual interaktif', bedah: 'Bedah kode',
};

export function Pelajaran() {
  const { id = '' } = useParams();
  const ada = PELAJARAN.has(id);
  const { data, galat, terkunci, butuh, ulang } = useIsi<{ langkah: Langkah[] }>(ada ? `pelajaran/${id}` : null);
  if (terkunci) return <Terkunci butuh={butuh} />;
  if (ada && !data) return <MemuatIsi galat={galat} ulang={ulang} />;
  return <Isi key={id} id={id} langkah={data?.langkah ?? []} />;
}

function Isi({ id, langkah }: { id: string; langkah: Langkah[] }) {
  const info = PELAJARAN.get(id);
  const { progres, ubah, tandaiAktif } = useBelajar();
  const rayakan = useRayakan();
  const nav = useNavigate();
  const p = info && { ...info.pelajaran, langkah };
  const tercapai = progres.akademi[id]?.l ?? 0;
  const selesaiPelajaran = !!progres.akademi[id]?.s;
  const [param] = useSearchParams();
  const awal = () => { const n = (PELAJARAN.get(id)?.pelajaran.langkah.length ?? 1) - 1; const capai = progres.akademi[id]?.l ?? 0; const q = Number(param.get('langkah')); return Number.isInteger(q) && q >= 1 && q - 1 <= capai ? Math.min(q - 1, n) : Math.min(capai, n); };
  const [i, setI] = useState(awal);
  const [arah, setArah] = useState(1);
  const [tamat, setTamat] = useState(false);
  const salahRef = useRef<Set<number>>(new Set());
  const [skor, setSkor] = useState<{ kini: number; total: number; terbaik: SkorUji } | null>(null);
  useEffect(() => { setI(awal()); setTamat(false); salahRef.current = new Set(); setSkor(null); window.scrollTo({ top: 0 }); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const tandai = useCallback((k: number) => {
    tandaiAktif();
    ubah((x) => {
      const kini = x.akademi[id] ?? { l: 0, s: 0 };
      if (kini.l < k + 1) x.akademi[id] = { ...kini, l: k + 1 };
    });
  }, [id, ubah, tandaiAktif]);

  if (!info || !p) return <Kosong ikon={<GraduationCap className="size-7" />} judul={tx("Pelajaran tidak ditemukan")} aksi={<Link to="/akademi"><Tombol>{tx("Kembali ke Akademi")}</Tombol></Link>} />;

  const n = p.langkah.length;
  const l = p.langkah[i];
  const sudah = i < tercapai;
  const ke = (k: number) => { if (k < 0 || k >= n || k > tercapai) return; setArah(k > i ? 1 : -1); setI(k); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const selesaikan = () => {
    if (p.uji) {
      const total = p.langkah.filter((x) => JENIS_SOAL.has(x.jenis)).length;
      const kini = Math.max(0, total - salahRef.current.size);
      setSkor({ kini, total, terbaik: simpanSkorUji(id, kini, total) });
    }
    if (!selesaiPelajaran) {
      ubah((x) => { x.akademi[id] = { l: n, s: Date.now() }; });
      const semua = pelajaranKursus(info.kursus);
      const habis = semua.every((q) => q.id === id || progres.akademi[q.id]?.s);
      rayakan({ jenis: 'lulus', judul: habis ? `Kursus selesai: ${info.kursus.judul}` : p.judul });
    }
    setTamat(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const ulang = () => {
    if (p.uji) { // uji diulang dari nol agar skor percobaan pertama dihitung lagi
      ubah((x) => { const k = x.akademi[id]; if (k) x.akademi[id] = { ...k, l: 0 }; });
      salahRef.current = new Set(); setSkor(null);
    }
    setTamat(false); setI(0);
  };
  if (tamat) return <LayarTamat judul={p.judul} uji={!!p.uji} skor={skor} sesudah={info.sesudah} ulang={ulang} kembali={() => nav('/akademi')} />;

  return (
    <div>
      {/* kepala pelajaran */}
      <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <Link to="/akademi" className="-ml-2 flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-stone-500 hover:bg-stone-100 hover:text-stone-800"><ArrowLeft className="size-4" />{" "}{tx("Akademi")}</Link>
        <div className="min-w-0 basis-full sm:basis-0 sm:flex-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-aksen-600 sm:text-xs">{tx("Bab")}{" "}{info.bab + 1} · {p.uji ? tx("Uji Bab") : `Pelajaran ${info.urut}`} — <Konten teks={info.kursus.bab[info.bab].judul} /></div>
          <h1 className="text-balance font-judul text-[22px] font-extrabold leading-tight tracking-tight text-stone-900 sm:truncate sm:text-[28px]"><Konten teks={p.judul} /></h1>
        </div>
        {selesaiPelajaran && <span className="flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700"><CheckCircle2 className="size-3.5" />{" "}{tx("Sudah selesai")}</span>}
      </div>
      <div className="mb-8 flex gap-1.5">
        {p.langkah.map((x, k) => {
          const Ik = IKON[x.jenis];
          const bisa = k <= tercapai;
          return (
            <button key={k} onClick={() => ke(k)} disabled={!bisa} title={`${k + 1}. ${NAMA[x.jenis]}${'judul' in x && x.judul ? ' — ' + x.judul : ''}`}
              className={cx('group relative h-9 min-w-0 flex-1 overflow-hidden rounded-xl transition-colors', k === i ? 'bg-aksen-600 text-white shadow-aksen' : k < tercapai ? 'bg-aksen-100 text-aksen-700 hover:bg-aksen-200' : bisa ? 'bg-stone-200 text-stone-600' : 'bg-stone-100 text-stone-300')}>
              <span className="flex h-full min-w-0 items-center justify-center gap-1.5 px-2.5 text-xs font-bold">
                {!bisa ? <Lock className="size-3 shrink-0" /> : k < tercapai && k !== i ? <CheckCircle2 className="size-3.5 shrink-0" /> : <Ik className="size-3.5 shrink-0" />}
                <span className="hidden min-w-0 truncate xl:inline">{NAMA[x.jenis]}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* isi langkah */}
      <AnimatePresence mode="wait" custom={arah}>
        <motion.div key={id + ':' + i} custom={arah} initial={{ opacity: 0, x: 40 * arah }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 * arah }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
          <KonteksPemeran.Provider value={info.kursus.pemeran}>
            <KonteksLabel.Provider value={info.kursus.labelCatatan ?? 'Catatan Bu Ratna'}>
              <IsiLangkah l={l} selesai={sudah} tandai={() => tandai(i)} salah={() => { if (!sudah) salahRef.current.add(i); }} idDraf={`${id}:${i}`} />
            </KonteksLabel.Provider>
          </KonteksPemeran.Provider>
        </motion.div>
      </AnimatePresence>

      {/* navigasi bawah */}
      <div className="sticky bottom-0 z-30 -mx-4 mt-10 border-t border-stone-200/70 bg-kanvas/90 backdrop-blur sm:-mx-6 lg:-mx-10">
        <div className="flex items-center gap-3 px-4 py-3 sm:px-6 lg:px-10">
          <button onClick={() => ke(i - 1)} disabled={i === 0} className="flex h-11 items-center gap-2 rounded-xl border border-stone-200 bg-permukaan px-4 text-sm font-bold text-stone-600 disabled:opacity-40"><ArrowLeft className="size-4" /> <span className="hidden sm:inline">{tx("Sebelumnya")}</span></button>
          <div className="flex-1 text-center text-xs font-semibold text-stone-400">
            <span className="angka">{tx("Langkah")}{" "}{i + 1}{" "}{tx("dari")}{" "}{n}</span>
            {!sudah && l.jenis !== 'cerita' && l.jenis !== 'materi' && l.jenis !== 'visual' && <span className="ml-2 hidden text-amber-600 sm:inline">{tx("· selesaikan interaksi di atas untuk lanjut")}</span>}
          </div>
          {i < n - 1
            ? <motion.button whileTap={{ scale: 0.96 }} animate={sudah ? { scale: [1, 1.05, 1] } : {}} transition={{ duration: 0.5 }} onClick={() => ke(i + 1)} disabled={!sudah}
                className="flex h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-aksen-500 to-aksen-600 px-5 text-sm font-bold text-white shadow-aksen disabled:from-stone-300 disabled:to-stone-400 disabled:shadow-none">{tx("Lanjut")}{" "}<ArrowRight className="size-4" /></motion.button>
            : <motion.button whileTap={{ scale: 0.96 }} onClick={selesaikan} disabled={!sudah}
                className="flex h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-emerald-500 to-emerald-600 px-5 text-sm font-bold text-white shadow-lg disabled:from-stone-300 disabled:to-stone-400"><Trophy className="size-4" /> {p.uji ? tx("Selesaikan uji") : tx("Selesaikan pelajaran")}</motion.button>}
        </div>
      </div>
    </div>
  );
}

function IsiLangkah({ l, selesai, tandai, salah, idDraf }: { l: Langkah; selesai: boolean; tandai: () => void; salah: () => void; idDraf: string }) {
  switch (l.jenis) {
    case 'cerita': return <LangkahCerita data={l} selesai={selesai} tandai={tandai} />;
    case 'materi': return <LangkahMateri data={l} selesai={selesai} tandai={tandai} />;
    case 'walkthrough': return <LangkahWalkthrough data={l} selesai={selesai} tandai={tandai} />;
    case 'rakit': return <LangkahRakit data={l} selesai={selesai} tandai={tandai} salah={salah} />;
    case 'kuis': return <LangkahKuis data={l} selesai={selesai} tandai={tandai} salah={salah} />;
    case 'celah': return <LangkahCelah data={l} selesai={selesai} tandai={tandai} salah={salah} />;
    case 'jelajah': return <LangkahJelajah data={l} selesai={selesai} tandai={tandai} />;
    case 'latihan': return <LangkahLatihan data={l} selesai={selesai} tandai={tandai} idDraf={idDraf} />;
    case 'visual': return <LangkahVisual data={l} selesai={selesai} tandai={tandai} />;
    case 'bedah': return <LangkahBedah data={l} selesai={selesai} tandai={tandai} />;
  }
}

function LayarTamat({ judul, uji, skor, sesudah, ulang, kembali }: { judul: string; uji: boolean; skor: { kini: number; total: number; terbaik: SkorUji } | null; sesudah?: { id: string; judul: string; ringkas: string }; ulang: () => void; kembali: () => void }) {
  const persen = skor ? Math.round((skor.kini / skor.total) * 100) : 0;
  return (
    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={pegas} className="mx-auto max-w-2xl py-10 text-center">
      <motion.div initial={{ rotate: -20, scale: 0.4 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
        className="mx-auto grid size-24 place-items-center rounded-[28px] bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg"><Trophy className="size-11" /></motion.div>
      <h1 className="mt-6 font-judul text-[32px] font-extrabold tracking-tight text-stone-900">{uji ? tx("Uji bab selesai!") : tx("Pelajaran selesai!")}</h1>
      <p className="mt-2 text-[15px] text-stone-500">{tx("Kamu menuntaskan")}{" "}<b className="text-stone-800">{judul}</b>{tx(". Progresmu tersimpan, dan setiap langkah bisa diulang kapan saja.")}</p>
      {uji && skor && (
        <div className="mx-auto mt-6 max-w-md rounded-3xl bg-permukaan p-5 ring-1 ring-stone-200/80">
          <div className="text-xs font-bold uppercase tracking-wider text-stone-400">{tx("Benar pada percobaan pertama")}</div>
          <div className="mt-1 font-judul text-4xl font-extrabold text-stone-900 angka">{skor.kini}<span className="text-xl text-stone-400">/{skor.total}</span></div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-stone-100"><motion.div initial={{ width: 0 }} animate={{ width: `${persen}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} className={cx('h-full rounded-full', persen >= 80 ? 'bg-emerald-500' : persen >= 60 ? 'bg-amber-500' : 'bg-rose-500')} /></div>
          <p className="mt-3 text-sm text-stone-600">{persen >= 80 ? tx("Konsep bab ini sudah matang. Mantap!") : persen >= 60 ? tx("Sudah cukup baik. Ulangi soal yang keliru agar makin melekat.") : tx("Coba baca ulang pelajaran bab ini, lalu ulangi uji untuk memperbaiki skor.")}</p>
          <p className="mt-1 text-xs text-stone-400 angka">{tx("Skor terbaik:")}{" "}{skor.terbaik.skor}/{skor.terbaik.total}</p>
        </div>
      )}
      {sesudah ? (
        <Link to={`/akademi/${sesudah.id}`} className="mt-8 block">
          <motion.div whileHover={{ y: -4 }} transition={pegas} className="permukaan-gelap rounded-3xl bg-arang-900 p-6 text-left text-white shadow-melayang">
            <div className="text-xs font-bold uppercase tracking-wider text-aksen-300">{tx("Pelajaran berikutnya")}</div>
            <div className="mt-1.5 text-xl font-extrabold"><Konten teks={sesudah.judul} /></div>
            <p className="mt-1 text-sm text-stone-300"><Konten teks={sesudah.ringkas} /></p>
            <span className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-aksen-400 to-aksen-600 px-5 text-sm font-bold shadow-aksen">{tx("Lanjutkan")}{" "}<ArrowRight className="size-4" /></span>
          </motion.div>
        </Link>
      ) : <div className="mt-8 rounded-3xl bg-aksen-50 p-6 text-aksen-900 ring-1 ring-aksen-200">{tx("🎓 Ini pelajaran terakhir kursus. Luar biasa!")}</div>}
      <div className="mt-5 flex justify-center gap-3">
        <button onClick={ulang} className="rounded-xl border border-stone-200 bg-permukaan px-4 py-2.5 text-sm font-bold text-stone-600">{uji ? tx("Ulangi uji") : tx("Ulangi pelajaran")}</button>
        <button onClick={kembali} className="rounded-xl border border-stone-200 bg-permukaan px-4 py-2.5 text-sm font-bold text-stone-600">{tx("Ke daftar kursus")}</button>
      </div>
    </motion.div>
  );
}
