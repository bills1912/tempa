/**
 * WALKTHROUGH — kode dijalankan baris demi baris (gaya Log2Base2):
 * baris aktif disorot di kiri, panggung kanan (graf + tabel) berubah mengikuti setiap langkah.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clapperboard, Database, Table2 } from 'lucide-react';
import type { Langkah } from '../../shared/akademi/tipe.ts';
import { kunciTriple, tampilTerm, type Triple } from '../../shared/rdf/model.ts';
import { inferensiRDFS, jalankanSparql, varTerlihat, type HasilSparql, type LangkahJejak } from '../../shared/rdf/sparql.ts';
import { GalatRDF } from '../../shared/rdf/model.ts';
import { cx } from '../components/ui';
import { GrafRDF } from './Graf';
import { JudulLangkah, Panggung } from './Langkah';
import { KodeSorot, KontrolPutar, KotakGalat, TabelBinding, TeksAkademi, useTurtle } from './umum';

type DataWT = Extract<Langkah, { jenis: 'walkthrough' }>;

export function LangkahWalkthrough({ data, selesai, tandai }: { data: DataWT; selesai: boolean; tandai: () => void }) {
  return data.bahasa === 'turtle'
    ? <WalkTurtle data={data} selesai={selesai} tandai={tandai} />
    : <WalkSparql data={data} selesai={selesai} tandai={tandai} />;
}

function Kerangka({ judul, pengantar, kiri, kanan, kontrol }: { judul: string; pengantar: string; kiri: React.ReactNode; kanan: React.ReactNode; kontrol: React.ReactNode }) {
  return (
    <div>
      <JudulLangkah ikon={<Clapperboard className="size-4" />} label="Walkthrough · lihat kode bekerja" judul={judul} />
      <TeksAkademi teks={pengantar} className="mb-5 max-w-4xl text-[15px] text-stone-600" />
      <div className="mb-4">{kontrol}</div>
      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex min-w-0 flex-col gap-4 lg:w-[40%] lg:shrink-0">{kiri}</div>
        <div className="min-w-0 flex-1">{kanan}</div>
      </div>
    </div>
  );
}

function Keterangan({ k, n, teks }: { k: number; n: number; teks: string }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div key={k + teks} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}
        className="relative rounded-[22px] bg-permukaan p-5 text-[15px] text-stone-700 shadow-lembut ring-1 ring-stone-200/70">
        <div className="absolute -top-3 left-5 rounded-full bg-aksen-600 px-2.5 py-0.5 text-[11px] font-bold text-white angka">Langkah {k + 1} / {n}</div>
        <TeksAkademi teks={teks} />
      </motion.div>
    </AnimatePresence>
  );
}

/* ============================== TURTLE ============================== */
function WalkTurtle({ data, selesai, tandai }: { data: Extract<DataWT, { bahasa: 'turtle' }>; selesai: boolean; tandai: () => void }) {
  const [i, setI] = useState(0);
  const { graf, galat } = useTurtle(data.kode);
  const ke = useCallback((k: number) => setI(Math.max(0, Math.min(data.langkah.length - 1, k))), [data.langkah.length]);
  useEffect(() => { if (i === data.langkah.length - 1 && !selesai) tandai(); }, [i, data.langkah.length, selesai, tandai]);
  const l = data.langkah[i];
  const batas = Math.max(0, ...data.langkah.slice(0, i + 1).flatMap((x) => x.baris));
  const terlihat = useMemo(() => new Set(graf.triples.filter((t) => (t.baris ?? 0) <= batas).map(kunciTriple)), [graf, batas]);
  const sorot = useMemo(() => new Set(graf.triples.filter((t) => l.baris.includes(t.baris ?? -1)).map(kunciTriple)), [graf, l]);
  const baru = graf.triples.filter((t) => l.baris.includes(t.baris ?? -1));
  const jumlah = terlihat.size;
  const nBaris = data.kode.split('\n').length;
  const redup = Array.from({ length: nBaris }, (_, k) => k + 1).filter((b) => b > batas && !l.baris.includes(b));
  return (
    <Kerangka judul={data.judul} pengantar={data.pengantar}
      kontrol={<KontrolPutar i={i} n={data.langkah.length} ke={ke} />}
      kiri={<>
        <KodeSorot kode={data.kode} aktif={l.baris} redup={redup} className="max-h-[46vh]" />
        <Keterangan k={i} n={data.langkah.length} teks={l.teks} />
      </>}
      kanan={
        <Panggung judul={<><Database className="size-4 text-aksen-500" /> Isi graf <span className="ml-auto rounded-full bg-aksen-100 px-2.5 py-0.5 text-xs text-aksen-700 angka">{jumlah} triple</span></>}>
          {galat ? <div className="p-5"><KotakGalat galat={galat} /></div> : (
            <div className="flex h-full flex-col">
              <GrafRDF triples={graf.triples} prefiks={graf.prefiks} terlihat={terlihat} sorotTriple={sorot} className="min-h-0 flex-1" kosong="Belum ada triple — baris ini hanya menyiapkan (misalnya @prefix)." />
              {baru.length > 0 && <DaftarTriple triples={baru} prefiks={graf.prefiks} judul="Triple baru dari baris ini" />}
            </div>
          )}
        </Panggung>
      } />
  );
}

export function DaftarTriple({ triples, prefiks, judul }: { triples: Triple[]; prefiks: Record<string, string>; judul: string }) {
  return (
    <div className="max-h-44 overflow-auto border-t border-stone-200/70 bg-permukaan/90 px-4 py-3 backdrop-blur">
      <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400">{judul}</div>
      <div className="space-y-1">
        {triples.map((t, k) => (
          <motion.div key={kunciTriple(t)} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * 0.07 }} className="grid grid-cols-3 gap-2 font-mono text-[12.5px]">
            <span className="truncate rounded-md bg-sky-50 px-2 py-0.5 text-sky-800" title="subjek">{tampilTerm(t.s, prefiks)}</span>
            <span className="truncate rounded-md bg-aksen-50 px-2 py-0.5 text-aksen-800" title="predikat">{tampilTerm(t.p, prefiks)}</span>
            <span className="truncate rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-800" title="objek">{tampilTerm(t.o, prefiks)}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

/* ============================== SPARQL ============================== */
export function keteranganJejak(j: LangkahJejak, pertamaPola: boolean): string {
  switch (j.jenis) {
    case 'pola': return pertamaPola
      ? `Mesin membaca pola [[${j.teks}]] lalu menyisir SEMUA triple di graf mencari yang bentuknya cocok. Bagian yang tetap (bukan variabel) harus sama persis; bagian bervariabel (?…) boleh apa saja dan nilainya "diikat" ke variabel itu. Hasil: **${j.sesudah} baris**.`
      : `Pola berikutnya: [[${j.teks}]]. Untuk SETIAP baris yang sudah ada (${j.sebelum}), mesin mencari triple yang cocok **dengan nilai variabel yang sudah terikat**. Baris yang tidak menemukan pasangan dibuang — inilah "join". Sisa: **${j.sesudah} baris**.`;
    case 'filter': return `FILTER menyaring: setiap baris diuji dengan syarat [[${j.teks.replace(/^.*?FILTER/i, 'FILTER')}]]. Yang bernilai benar lolos. Dari ${j.sebelum} baris, **${j.sesudah} lolos**.`;
    case 'optional': return `OPTIONAL mencoba menambahkan informasi. Bila baris punya pasangan, kolom baru diisi; bila tidak, baris **tetap disimpan** dengan kolom kosong (—). ${j.sebelum} → **${j.sesudah} baris**.`;
    case 'union': return `UNION menjalankan dua (atau lebih) cabang pola secara terpisah lalu **menggabungkan** hasilnya: total **${j.sesudah} baris**.`;
    case 'minus': return `MINUS membuang baris yang juga cocok dengan pola di dalamnya. ${j.sebelum} → **${j.sesudah} baris**.`;
    case 'bind': return `BIND menghitung nilai baru untuk setiap baris dan menyimpannya di variabel baru. Jumlah baris tetap **${j.sesudah}**.`;
    case 'values': return `VALUES menyediakan daftar nilai awal secara langsung. Kini ada **${j.sesudah} baris**.`;
    case 'agregat': return `Baris-baris dikelompokkan (GROUP BY) lalu dihitung dengan fungsi agregat (COUNT/SUM/AVG/…). ${j.sebelum} baris → **${j.sesudah} kelompok**.`;
    case 'urut': return `ORDER BY mengurutkan **${j.sesudah} baris** sesuai kriteria. Isinya tidak berubah, hanya urutannya.`;
    case 'distinct': return `DISTINCT membuang baris kembar. ${j.sebelum} → **${j.sesudah} baris unik**.`;
    case 'batas': return `[[${j.teks}]] memotong hasil: dari ${j.sebelum} baris, diambil **${j.sesudah}**.`;
    default: return '';
  }
}
function barisKode(kode: string, j: LangkahJejak): number[] {
  if (j.baris) return [j.baris];
  const kata: Record<string, RegExp> = { urut: /ORDER\s+BY/i, batas: /LIMIT|OFFSET/i, distinct: /DISTINCT/i, agregat: /GROUP\s+BY|COUNT|SUM|AVG|MIN|MAX/i, values: /VALUES/i };
  const re = kata[j.jenis];
  if (!re) return [];
  const k = kode.split('\n').findIndex((b) => re.test(b));
  return k >= 0 ? [k + 1] : [];
}

function WalkSparql({ data, selesai, tandai }: { data: Extract<DataWT, { bahasa: 'sparql' }>; selesai: boolean; tandai: () => void }) {
  const dasar = useTurtle(data.data);
  const graf = useMemo(() => (data.inferensi ? inferensiRDFS(dasar.graf) : dasar.graf), [dasar.graf, data.inferensi]);
  const hasil = useMemo((): HasilSparql | GalatRDF => { try { return jalankanSparql(data.kode, graf); } catch (e) { return e as GalatRDF; } }, [data.kode, graf]);
  const jejak = 'jenis' in hasil && hasil.jenis !== 'update' ? hasil.jejak : [];
  const n = jejak.length + 2;
  const [i, setI] = useState(0);
  const ke = useCallback((k: number) => setI(Math.max(0, Math.min(n - 1, k))), [n]);
  useEffect(() => { if (i === n - 1 && !selesai) tandai(); }, [i, n, selesai, tandai]);
  if (dasar.galat) return <KotakGalat galat={dasar.galat} />;
  if (hasil instanceof GalatRDF) return <KotakGalat galat={hasil} jenis="SPARQL" />;
  if (hasil.jenis === 'update') return null;

  const j = i > 0 && i < n - 1 ? jejak[i - 1] : null;
  const indeksPolaPertama = jejak.findIndex((x) => x.jenis === 'pola');
  const catatan = j ? data.catatan?.[i - 1] : undefined;
  const teks = i === 0
    ? `Sebelum apa pun dicocokkan, mesin memulai dengan **1 baris kosong** (belum ada variabel yang terikat). Graf di kanan adalah data yang akan dicari. Tekan **Langkah berikut** untuk melihat mesin bekerja.`
    : i === n - 1
      ? hasil.jenis === 'select' ? `**Hasil akhir:** ${hasil.baris.length} baris, dengan kolom ${hasil.vars.map((v) => `[[?${v}]]`).join(', ')}. Inilah yang dikembalikan kueri ke kamu.` + (data.catatan?.[jejak.length] ? '\n\n' + data.catatan[jejak.length] : '')
        : hasil.jenis === 'ask' ? `**Hasil ASK:** [[${hasil.nilai}]] — ${hasil.nilai ? 'polanya ditemukan setidaknya sekali.' : 'polanya tidak ditemukan sama sekali.'}` : `**Hasil CONSTRUCT:** ${hasil.triples.length} triple baru dibentuk dari templat.`
      : (catatan ? catatan + '\n\n' : '') + keteranganJejak(j!, i - 1 === indeksPolaPertama);
  const aktif = j ? barisKode(data.kode, j) : i === n - 1 ? [data.kode.split('\n').findIndex((b) => /SELECT|ASK|CONSTRUCT/i.test(b)) + 1] : [];
  const semuaTersentuh = new Set(jejak.flatMap((x) => x.triples.map(kunciTriple)));
  const sorot = j ? new Set(j.triples.map(kunciTriple)) : i === n - 1 ? semuaTersentuh : new Set<string>();
  const contoh = j ? j.contoh : i === 0 ? [{}] : hasil.jenis === 'select' ? hasil.baris : [];
  const vars = j || i === 0 ? [...new Set(contoh.flatMap((b) => Object.keys(b)))].filter(varTerlihat) : hasil.jenis === 'select' ? hasil.vars : [];
  const jumlah = j ? j.sesudah : i === 0 ? 1 : hasil.jenis === 'select' ? hasil.baris.length : 0;
  const sebelumnya = i > 1 ? new Set(Object.keys(jejak[i - 2]?.contoh[0] ?? {})) : new Set<string>();
  const varBaru = new Set(vars.filter((v) => !sebelumnya.has(v)));
  return (
    <Kerangka judul={data.judul} pengantar={data.pengantar}
      kontrol={<KontrolPutar i={i} n={n} ke={ke} labelAkhir="Hasil akhir" />}
      kiri={<>
        <KodeSorot kode={data.kode} aktif={aktif} className="max-h-[42vh]" />
        <Keterangan k={i} n={n} teks={teks} />
      </>}
      kanan={
        <Panggung judul={<><Database className="size-4 text-aksen-500" /> Graf data {data.inferensi && <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[11px] text-purple-700">+ inferensi RDFS</span>}
          {sorot.size > 0 && <span className="ml-auto text-xs font-semibold text-aksen-600">{sorot.size} triple cocok disorot</span>}</>}>
          <div className="flex h-full flex-col">
            <GrafRDF triples={graf.triples} prefiks={graf.prefiks} sorotTriple={sorot} redup={sorot.size > 0} className="min-h-0 flex-[1.35]" legenda={false} />
            <div className="flex min-h-0 flex-1 flex-col border-t border-stone-200/70 bg-permukaan/85 p-3 backdrop-blur">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500">
                <Table2 className="size-3.5" /> {i === n - 1 ? 'Hasil kueri' : 'Tabel binding sementara'}
                <motion.span key={jumlah + ':' + i} initial={{ scale: 1.5, color: 'var(--a-600)' }} animate={{ scale: 1, color: 'var(--n-500)' }} className={cx('ml-auto rounded-full bg-stone-100 px-2.5 py-0.5 normal-case angka')}>
                  {j && j.sebelum !== j.sesudah ? `${j.sebelum} → ${j.sesudah}` : jumlah} baris
                </motion.span>
              </div>
              <div className="min-h-0 flex-1">
                {hasil.jenis === 'ask' && i === n - 1
                  ? <div className={cx('grid h-full place-items-center rounded-2xl text-3xl font-extrabold', hasil.nilai ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600')}>{String(hasil.nilai)}</div>
                  : <TabelBinding vars={vars} baris={contoh} prefiks={graf.prefiks} sorotVar={varBaru} maks={12} kosong="Tidak ada baris yang tersisa." />}
              </div>
            </div>
          </div>
        </Panggung>
      } />
  );
}
