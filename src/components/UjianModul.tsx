/** Kuis Modul Belajar (latihan, tidak memengaruhi sertifikat): soal pilihan ganda satu per satu, umpan balik langsung, skor terbaik disimpan lokal. */
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, RotateCcw, Trophy, X } from 'lucide-react';
import type { Soal } from '../../shared/modul/index.ts';
import { bacaSkorUji, simpanSkorUji } from '../lib/uji';
import { KodePython } from './Materi';
import { Jendela, TeksKaya, Tombol, cx, pegas } from './ui';
import { tx } from '../lib/bahasa';
import { useIsi } from '../lib/isi';
import { MemuatIsi, Terkunci } from './Terkunci';

type Disiapkan = Soal & { urutan: number[] };

function acak<T>(xs: T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const siapkan = (soal: Soal[], jumlah?: number): Disiapkan[] =>
  (jumlah ? acak(soal).slice(0, jumlah) : soal).map((s) => ({ ...s, urutan: acak(s.opsi.map((_, i) => i)) }));

export const skorUjian = (id: string) => bacaSkorUji('modul:' + id);

type Prop = { id: string; judul: string; jumlah?: number; bahasa: string; buka: boolean; tutup: () => void };
export function UjianModul(p: Prop) {
  const [pernah, setPernah] = useState(false);
  if (p.buka && !pernah) setPernah(true);
  const { data, galat, terkunci, butuh, ulang } = useIsi<Soal[]>(pernah ? `ujian/${p.id}` : null);
  if (data) return <Ujian {...p} soal={data} />;
  return <Jendela buka={p.buka} tutup={p.tutup} judul={p.judul}>{terkunci ? <Terkunci butuh={butuh} /> : <MemuatIsi galat={galat} ulang={ulang} />}</Jendela>;
}

function Ujian({ id, judul, soal, jumlah, bahasa, buka, tutup }: Prop & { soal: Soal[] }) {
  const [percobaan, setPercobaan] = useState(0);
  const daftar = useMemo(() => siapkan(soal, jumlah), [soal, jumlah, percobaan]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [pilih, setPilih] = useState<number | null>(null);
  const [benar, setBenar] = useState<boolean[]>([]);
  const [terbaik, setTerbaik] = useState(() => skorUjian(id));
  const s = daftar[i];

  const ulang = () => { setPercobaan((n) => n + 1); setI(0); setPilih(null); setBenar([]); };
  const jawab = (asli: number) => {
    if (pilih !== null) return;
    setPilih(asli);
    const hasil = [...benar, asli === s.jawab];
    setBenar(hasil);
    if (hasil.length === daftar.length) setTerbaik(simpanSkorUji('modul:' + id, hasil.filter(Boolean).length, daftar.length));
  };
  const lanjut = () => { setI((n) => n + 1); setPilih(null); };
  const skor = benar.filter(Boolean).length;

  return (
    <Jendela buka={buka} tutup={tutup} judul={<span className="flex items-center gap-2"><Trophy className="size-5 text-amber-500" />{judul}</span>} lebar="max-w-3xl">
      {i < daftar.length && s && (
          <div>
            <div className="mb-3 flex items-center gap-3 text-xs font-semibold text-stone-500">
              <span>{tx("Soal")}{" "}{i + 1}{" "}{tx("dari")}{" "}{daftar.length}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-100"><motion.div className="h-full rounded-full bg-aksen-500" animate={{ width: `${((i + (pilih !== null ? 1 : 0)) / daftar.length) * 100}%` }} /></div>
              <span className="angka">{skor}{" "}{tx("benar")}</span>
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={i + '-' + percobaan} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }}>
                <p className="text-[16px] font-semibold leading-relaxed text-stone-900"><TeksKaya teks={s.tanya} /></p>
                {s.kode && <KodePython kode={s.kode} bahasa={bahasa} className="mt-3" />}
                <div className="mt-4 space-y-2">
                  {s.urutan.map((asli, k) => {
                    const dipilih = pilih === asli;
                    const kunci = pilih !== null && asli === s.jawab;
                    return (
                      <button key={asli} type="button" onClick={() => jawab(asli)} disabled={pilih !== null}
                        className={cx('flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left text-[15px] transition',
                          kunci ? 'border-emerald-400 bg-emerald-50' : dipilih ? 'border-rose-400 bg-rose-50' : 'border-stone-200 bg-permukaan hover:border-aksen-300 hover:bg-aksen-50/40',
                          pilih !== null && !kunci && !dipilih && 'opacity-60')}>
                        <span className={cx('grid size-6 shrink-0 place-items-center rounded-lg text-xs font-extrabold', kunci ? 'bg-emerald-500 text-white' : dipilih ? 'bg-rose-500 text-white' : 'bg-stone-100 text-stone-500')}>
                          {kunci ? <Check className="size-3.5" strokeWidth={3} /> : dipilih ? <X className="size-3.5" strokeWidth={3} /> : String.fromCharCode(65 + k)}
                        </span>
                        <span className="min-w-0 flex-1 text-stone-800"><TeksKaya teks={s.opsi[asli]} /></span>
                      </button>
                    );
                  })}
                </div>
                {pilih !== null && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={pegas}
                    className={cx('mt-4 rounded-2xl p-3.5 text-[14px]', pilih === s.jawab ? 'bg-emerald-50 text-emerald-950' : 'bg-amber-50 text-amber-950')}>
                    <b>{pilih === s.jawab ? 'Benar. ' : 'Belum tepat. '}</b><TeksKaya teks={s.alasan} />
                  </motion.div>
                )}
                {pilih !== null && i < daftar.length - 1 && <div className="mt-4 flex justify-end"><Tombol ikon={<ArrowRight className="size-4" />} onClick={lanjut}>{tx("Soal berikutnya")}</Tombol></div>}
                {pilih !== null && i === daftar.length - 1 && <div className="mt-4 flex justify-end"><Tombol ikon={<Trophy className="size-4" />} onClick={() => setI(daftar.length)}>{tx("Lihat hasil")}</Tombol></div>}
              </motion.div>
            </AnimatePresence>
          </div>
      )}
      {i >= daftar.length && (
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={pegas} className="text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-3xl bg-amber-50 text-amber-500"><Trophy className="size-10" /></div>
          <div className="mt-3 text-3xl font-extrabold text-stone-900 angka">{skor} / {daftar.length}</div>
          <p className="mt-1 text-sm text-stone-500">{skor / daftar.length >= 0.8 ? tx("Lulus! Konsep modul ini sudah kamu kuasai.") : tx("Belum mencapai 80%. Baca ulang materi soal yang salah, lalu coba lagi.")}</p>
          {terbaik && <p className="mt-1 text-xs text-stone-400">{tx("Skor terbaik:")}{" "}{terbaik.skor}/{terbaik.total}</p>}
          <div className="mt-5 space-y-2 text-left">
            {daftar.map((d, k) => !benar[k] && (
              <div key={k} className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3 text-sm">
                <div className="font-semibold text-stone-800"><TeksKaya teks={d.tanya} /></div>
                <div className="mt-1 text-stone-700">{tx("Jawaban:")}{" "}<TeksKaya teks={d.opsi[d.jawab]} /></div>
                <div className="mt-1 text-stone-500"><TeksKaya teks={d.alasan} /></div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex justify-center gap-2">
            <Tombol varian="kedua" ikon={<RotateCcw className="size-4" />} onClick={ulang}>{tx("Ulangi kuis")}</Tombol>
            <Tombol onClick={tutup}>{tx("Selesai")}</Tombol>
          </div>
        </motion.div>
      )}
    </Jendela>
  );
}
