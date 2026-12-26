import '@fontsource/jersey-15';
import '@fontsource-variable/google-sans';
import '@fontsource-variable/google-sans-code';
import './mendarat.css';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { aturBahasa, pilih, useBahasa } from '../lib/bahasa';
import type { InfoSaya } from '../lib/types';
import { BAHASA, KISAH, SAGA, TANTANGAN, TIER, DAFTAR_TIER, POIN, JALUR, SOAL_PENEMPATAN, type Jalur } from '../../shared/kurikulum/index.ts';
import { MODUL } from '../../shared/modul/index.ts';
import { KURSUS, pelajaranKursus } from '../../shared/akademi/index.ts';
import { Logo } from '../components/Logo';
import { Kredit, PEMBUAT } from '../components/Kredit';
import { Rel } from './Rel';
import { CobaSoal } from './CobaSoal';
import { GimTempa } from './GimTempa';
import { Alur } from './Alur';
import { TautVoxel } from './TautVoxel';
import { Judul, Stasiun } from './Judul';
import { Harga } from '../publik/Harga';
import { tautanKontak } from '../../shared/kontak.ts';
import { TautanDokumen } from '../publik/Publik';
import { useJejak } from '../lib/jejak';
import { bukaSampul } from '../lib/sampul';
import { Lapis, Latar, useParalaks } from './Latar';
import type { Panggung } from './voxel/bengkel';

const GITHUB = `https://github.com/${PEMBUAT.github}`;
const TIER_EN: Record<number, [string, string]> = {
  1: ['Foundation', 'Vanilla, from scratch'], 2: ['Practitioner', 'Core data science algorithms'], 3: ['Engineer', 'Production ready'],
  4: ['Industry', 'Client standards and SLAs'], 5: ['Research', 'On par with paper components'],
};
const CONTOH: Record<number, [string, string][]> = {
  1: [['Hierarki sensor IoT dengan OOP modern', 'An IoT sensor hierarchy with modern OOP'], ['Refactor kode legacy agar lolos PEP 8', 'Refactor legacy code to pass PEP 8'], ['Autopilot: mobil tetap di jalan hanya dengan sensor', 'Autopilot: keep the car on the road by sensors alone']],
  2: [['Regresi linear: eliminasi Gauss dan gradient descent', 'Linear regression: Gaussian elimination and gradient descent'], ['Cache LRU O(1) dengan TTL', 'An O(1) LRU cache with TTL'], ['Pertumbuhan year-on-year dengan window function', 'Year-on-year growth with window functions']],
  3: [['NDVI Sentinel-2 dengan cloud mask dan zonal mean', 'Sentinel-2 NDVI with cloud mask and zonal mean'], ['IoU dan NMS untuk deteksi kapal', 'IoU and NMS for ship detection'], ['Autopilot: atur baterai agar mobil terus berjalan', 'Autopilot: manage the battery so the car keeps going']],
  4: [['Server MCP stateless dengan JSON-RPC 2.0', 'A stateless MCP server on JSON-RPC 2.0'], ['Retriever BM25 dan chunking untuk RAG', 'BM25 retriever and chunking for RAG'], ['Mesin autograd dari nol', 'An autograd engine from scratch']],
  5: [['Multi-head attention (causal)', 'Causal multi-head attention'], ['Autopilot: hindari rintangan yang bergerak', 'Autopilot: avoid moving obstacles'], ['Matriks dampak banjir per desa dengan GeoSPARQL', 'A per-village flood impact matrix in GeoSPARQL']],
};
const URAIAN: Record<number, [string, string]> = {
  1: ['Kembali ke dasar: class, function, tipe data, dan gaya penulisan yang rapi, tanpa bantuan library. Cocok kalau kamu sudah lama tidak mengetik kode dari baris kosong.', 'Back to basics: classes, functions, data types, and clean style, with no library to lean on. A good place to start if you have not written code from a blank line in a while.'],
  2: ['Kamu membuat ulang algoritma yang biasanya tinggal di-import, seperti regresi, group by, dan ROC-AUC. Setelah ini kamu paham apa yang dikerjakan library di balik satu baris kode.', 'You rebuild algorithms you would normally just import, such as regression, group by, and ROC-AUC. After this you know what a library does behind a single line of code.'],
  3: ['Soalnya mulai punya syarat seperti di tempat kerja: tetap cepat di data besar, aman di kasus tepi, dan hasilnya sama setiap kali dijalankan.', 'Problems now come with workplace conditions: stay fast on large data, survive edge cases, and give the same result on every run.'],
  4: ['Yang kamu kerjakan adalah komponen produk sungguhan: evaluasi detektor, server MCP, retriever untuk RAG, sampai analisis retensi pelanggan.', 'You build components found in real products: detector evaluation, an MCP server, a retriever for RAG, and customer retention analysis.'],
  5: ['Soal paling berat di Tempa. Kamu menulis sendiri komponen dari paper dan mengolah data spasial untuk melihat hutan yang hilang atau desa yang terdampak banjir.', 'The hardest problems in Tempa. You write components from papers yourself and work with spatial data to find lost forest or flooded villages.'],
};
const LANGIT_TIER = ['#dde4f5', '#ffeed2', '#d3e4ff', '#d2efe9', '#141a45'];
const ALAM_TIER = ['tambang', 'desa', 'kota', 'pabrik', 'orbit'];
const JALUR_EN: Record<Jalur, string> = { fondasi: 'Engineering basics', data: 'Data & SQL', ml: 'Machine learning', dl: 'Deep learning', cv: 'Computer vision & remote sensing', pr: 'Pattern recognition', ai: 'AI engineering', sim: 'Simulation & control', graf: 'Graph databases' };
const JALUR_ISI: Record<Jalur, [string, string]> = {
  fondasi: ['OOP, PEP 8, rate limiter, statistik streaming', 'OOP, PEP 8, rate limiters, streaming statistics'],
  data: ['Window function, cohort, deduplikasi, cache', 'Window functions, cohorts, deduplication, caching'],
  ml: ['Regresi linear, decision tree, metrik klasifikasi', 'Linear regression, decision trees, classification metrics'],
  dl: ['Conv2D, autograd, multi-head attention', 'Conv2D, autograd, multi-head attention'],
  cv: ['NDVI, NMS, AP@0.5 untuk deteksi objek', 'NDVI, NMS, AP@0.5 for object detection'],
  pr: ['K-means++ dan Dynamic Time Warping', 'K-means++ and Dynamic Time Warping'],
  ai: ['Server MCP, RAG, streaming LLM, JSON Schema', 'MCP servers, RAG, LLM streaming, JSON Schema'],
  sim: ['Mobil otonom dari jalur oval sampai rintangan bergerak', 'A self-driving car, from an oval track to moving obstacles'],
  graf: ['SPARQL, ontologi, dan GeoSPARQL', 'SPARQL, ontologies, and GeoSPARQL'],
};
const SAGA_EN: Record<string, string> = { gudang: 'Warehouse Robot BOT-7', kedai: 'Senja Coffee Shop', satelit: 'Nusantara Satellite Mission', pelabuhan: 'Coastal Harbour', detektif: 'Data Detective', bengkel: 'Nusantara Garage', graf: 'The Cooperative Thread', benteng: 'Cyber Fortress' };
const WARNA_TIER = ['#5c6896', '#ffb928', '#2c5cf0', '#16ab8f', '#ff6420'];

function useGerak() {
  const [hidup, setHidup] = useState(() => {
    try { const v = localStorage.getItem('tempa-gerak'); if (v) return v === '1'; } catch { /* */ }
    return !matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  return [hidup, () => setHidup((v) => { try { localStorage.setItem('tempa-gerak', v ? '0' : '1'); } catch { /* */ } return !v; })] as const;
}


function Pembuka({ hidup, daftar }: { hidup: boolean; daftar: Ajakan }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const wadah = useRef<HTMLElement>(null);
  const panggung = useRef<Panggung | null>(null);
  const [siap, setSiap] = useState(false);
  useEffect(() => {
    const g = wadah.current!.querySelector('img')!;
    void bukaSampul(Promise.all([g.decode().catch(() => {}), document.fonts.load("40px 'Jersey 15'").catch(() => {})]));
  }, []);
  const mau = useRef(hidup);
  const tampak = useRef(true);
  const atur = () => panggung.current?.jalan(mau.current && tampak.current && !document.hidden);
  useEffect(() => { mau.current = hidup; atur(); }, [hidup]);
  useEffect(() => {
    if (!hidup || panggung.current || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let batal = false;
    const id = setTimeout(() => {
      import('./voxel/bengkel').then(({ pasangBengkel }) => {
        if (batal || !kanvas.current) return;
        const kecil = matchMedia('(max-width: 767px)').matches;
        panggung.current = pasangBengkel(kanvas.current, { hemat: kecil, posisi: kecil ? [0.6, 1] : undefined, adegan: kecil ? (l) => Math.min(460, Math.max(320, l * 0.96)) : undefined, siap: () => setSiap(true), lambat: () => setSiap(false) });
        atur();
      }).catch(() => setSiap(false));
    }, 250);
    return () => { batal = true; clearTimeout(id); };
  }, [hidup]);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { tampak.current = e.isIntersecting; atur(); });
    o.observe(wadah.current!);
    document.addEventListener('visibilitychange', atur);
    return () => { o.disconnect(); document.removeEventListener('visibilitychange', atur); panggung.current?.buang(); panggung.current = null; };
  }, []);
  return (
    <section ref={wadah} className="pembuka" onClick={(e) => { if (!(e.target as Element).closest('a,button')) panggung.current?.pukul(); }}>
      <div className="pembuka-adegan">
      <picture>
      <source media="(max-width: 767px)" srcSet="/img/mendarat/hero-hp.webp" />
      <img className="pembuka-latar" src="/img/mendarat/hero.webp" fetchPriority="high" width={1920} height={1080}
        alt={pilih('Bengkel voxel Tempa: Bara si bara api menempa logam panas di landasan, Pak Cek si burung hantu mengawasi dari atas balok kode', 'The Tempa voxel workshop: Bara the ember hammers hot metal on an anvil while Pak Cek the owl watches from a stack of code blocks')}
        style={{ opacity: siap ? 0 : 1 }} />
      </picture>
      <canvas ref={kanvas} aria-hidden style={{ opacity: siap ? 1 : 0 }} />
      </div>
      <div className="pembuka-isi">
        <Judul h={1} besar pembuka bagian={[{ teks: pilih('Pakai AI boleh.', 'Use AI, sure.'), plat: 'biru' }, { teks: pilih('Bergantung jangan.', 'Don’t depend on it.'), plat: 'bara' }]} />
        <p className="pembuka-sub">{pilih('Latihan Python, SQL, dan data untuk kamu yang sehari-hari dibantu AI: tetap bisa menulis kodenya sendiri, dan tahu saat hasil AI diam-diam salah.', 'Python, SQL, and data practice for people who work with AI every day: keep writing code yourself, and know when the AI answer is quietly wrong.')}</p>
        <div className="pembuka-aksi">
          <Link className="tmb tmb-bara" to="/bongkar">{pilih('Bongkar Kode AI', 'Break the AI Code')}</Link>
          <Link className="tmb" to={daftar.ke}>{daftar.label}</Link>
        </div>
      </div>
    </section>
  );
}

function Tier() {
  const [aktif, setAktif] = useState(1);
  const daftar = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setAktif(Number((e.target as HTMLElement).dataset.tier)); }), { rootMargin: '-50% 0px -49% 0px' });
    daftar.current!.querySelectorAll('li[data-tier]').forEach((li) => o.observe(li));
    return () => o.disconnect();
  }, []);
  const nama = (t: number) => pilih(TIER[t as 1].nama, TIER_EN[t][0]);
  return (
    <section id="tier" className="bagian bagian-tier">
      <div className="latar latar-tier" aria-hidden>
        <div className="pentas" style={{ background: LANGIT_TIER[aktif - 1] }}>
          {ALAM_TIER.map((a, i) => (
            <div key={a} className="pentas-tier" data-posisi={i + 1 === aktif ? 'kini' : i + 1 < aktif ? 'lewat' : 'nanti'}>
              <Lapis nama={`${a}-jauh`} kelas="pentas-jauh" />
              <Lapis nama={a} kelas="pentas-dekat" />
            </div>
          ))}
        </div>
      </div>
      <Stasiun>{pilih('Lima tier', 'Five tiers')}</Stasiun>
      <div className="kepala">
        <Judul bagian={[{ teks: pilih('Dari bijih mentah', 'From raw ore') }, { teks: pilih('sampai mengorbit', 'to orbit'), plat: 'biru' }]} />
        <p>{pilih(`${TANTANGAN.length} tantangan disusun dalam lima tier, dari soal 12 menit sampai komponen yang butuh satu jam penuh. Kuasai 70% poin sebuah tier untuk mendapat lencananya. Tidak harus urut: tes penempatan bisa membawamu langsung ke tier yang pas.`, `${TANTANGAN.length} challenges arranged in five tiers, from 12-minute warm-ups to components that take a full hour. Earn 70% of a tier's points to earn its badge. You can skip ahead too: the placement test takes you straight to the right tier.`)}</p>
      </div>
      <div className="tier">
        <ol ref={daftar}>
          {DAFTAR_TIER.map((t) => {
            const soal = TANTANGAN.filter((c) => c.tier === t);
            const menit = soal.map((c) => c.minutes);
            return (
              <li key={t} data-tier={t} style={{ '--w': WARNA_TIER[t - 1] } as React.CSSProperties}>
                <div className="kotak-isi">
                  <div className="tier-kecil"><img className="tier-kecil-ruang" src={`/img/mendarat/kotak-${t}.webp`} alt="" width={1000} height={880} loading="lazy" /><img src={`/img/mendarat/tier-${t}.webp`} alt="" width={640} height={640} loading="lazy" /></div>
                  <h3><b>{t}</b><span>{nama(t)}<small>{pilih(TIER[t].sub, TIER_EN[t][1])}</small></span></h3>
                  <p>{pilih(...URAIAN[t])}</p>
                  <dl>
                    <div><dt>{pilih('Tantangan', 'Challenges')}</dt><dd>{soal.length}</dd></div>
                    <div><dt>{pilih('Poin per soal', 'Points each')}</dt><dd>{POIN[t]}</dd></div>
                    <div><dt>{pilih('Lama pengerjaan', 'Time per problem')}</dt><dd>{Math.min(...menit)}–{Math.max(...menit)} {pilih('menit', 'min')}</dd></div>
                  </dl>
                  <h4>{pilih('Contoh soalnya', 'Sample problems')}</h4>
                  <ul>{CONTOH[t].map(([a, b]) => <li key={a}>{pilih(a, b)}</li>)}</ul>
                  <p className="bahasa">{[...new Set(soal.map((c) => BAHASA[c.lang]))].map((b) => <span key={b}>{b}</span>)}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <figure className="tier-besar" aria-hidden style={{ '--w': WARNA_TIER[aktif - 1] } as React.CSSProperties}>
          <figcaption><b>{aktif}</b>{nama(aktif)}</figcaption>
          <div>{DAFTAR_TIER.map((t) => <img key={`k${t}`} className="tier-ruang" src={`/img/mendarat/kotak-${t}.webp`} alt="" width={1000} height={880} loading="lazy" data-aktif={t === aktif} />)}{DAFTAR_TIER.map((t) => <img key={t} src={`/img/mendarat/tier-${t}.webp`} alt="" width={640} height={640} loading="lazy" data-aktif={t === aktif} />)}</div>
          <span className="tier-tangga">{DAFTAR_TIER.map((t) => <i key={t} data-isi={t <= aktif} />)}</span>
        </figure>
      </div>
    </section>
  );
}

function CaraBelajar() {
  const python = MODUL.filter((m) => m.bahasa === 'python').length, rust = MODUL.filter((m) => m.bahasa === 'rust').length;
  const task = MODUL.reduce((n, m) => n + m.pelajaran.length, 0);
  const pelajaran = KURSUS.reduce((n, k) => n + pelajaranKursus(k).length, 0);
  const materi = MODUL.reduce((n, m) => n + (m.materiList?.length ?? 0), 0);
  const KARTU: { g: string; w: string; judul: string; teks: string; poin: string[] }[] = [
    { g: 'cerita', w: 'biru', judul: pilih('Mode Cerita', 'Story Mode'),
      teks: pilih(`${KISAH.length} misi dalam ${SAGA.length} cerita, dengan tokoh dan adegan 3D yang bergerak mengikuti kodemu. Kamu bisa memprogram robot gudang, mengolah citra satelit, atau melacak pencuri lewat log akses.`, `${KISAH.length} missions across ${SAGA.length} stories, with characters and 3D scenes that move with your code. Program a warehouse robot, process satellite images, or trace a thief through access logs.`),
      poin: SAGA.map((x) => pilih(x.judul, SAGA_EN[x.id] ?? x.judul)) },
    { g: 'modul', w: 'bara', judul: pilih('Modul Belajar', 'Learning Modules'),
      teks: pilih(`Untuk yang mulai dari nol: ${python} modul Python dan ${rust} modul Rust. Ada ${materi} materi, dan sebagian besar punya visual yang bisa dimainkan sebelum kamu mengerjakan ${task} task-nya.`, `For complete beginners: ${python} Python modules and ${rust} Rust modules. There are ${materi} lessons, most with visuals to play with before you take on the ${task} tasks.`),
      poin: [pilih('Dari Pemula sampai Industri', 'Beginner to Industry'), pilih('Lima task tiap materi', 'Five tasks per lesson'), pilih('Sertifikat tiap modul', 'A certificate per module')] },
    { g: 'akademi', w: 'toska', judul: pilih('Akademi', 'Academy'),
      teks: pilih(`${KURSUS.length} kursus panjang dengan ${pelajaran} pelajaran. Satu tentang graph database dengan RDF dan SPARQL, satu lagi membedah RF-DETR untuk mendeteksi sawit dari citra satelit.`, `${KURSUS.length} long courses with ${pelajaran} lessons. One covers graph databases with RDF and SPARQL, the other takes RF-DETR apart to detect oil palms in satellite images.`),
      poin: [pilih('Belajar lewat cerita', 'Taught through stories'), pilih('Uji di tiap bab', 'A quiz per chapter')] },
    { g: 'visualizer', w: 'kuning', judul: pilih('Visualizer Model', 'Model Visualizer'),
      teks: pilih('Lihat gambar berubah jadi kotak deteksi, lapis demi lapis, di RF-DETR dan YOLO26. Klik satu tahap untuk melihat bentuk tensor dan peta aktivasinya. Model hasil latihanmu sendiri juga bisa diunggah.', 'Watch an image become detection boxes, layer by layer, in RF-DETR and YOLO26. Click a stage to see its tensor shape and activation maps. You can upload a model you trained yourself too.'),
      poin: ['RF-DETR', 'YOLO26', pilih('Model unggahanmu', 'Your own model')] },
  ];
  return (
    <>
      <ul className="cara">
        {KARTU.map((k) => (
          <li key={k.g} className={`cara-${k.w}`}>
            <div><img className="cara-ruang" src={`/img/mendarat/kotak-${k.g}.webp`} alt="" width={1200} height={560} loading="lazy" /><img src={`/img/mendarat/${k.g}.webp`} alt="" width={640} height={640} loading="lazy" /></div>
            <h3>{k.judul}</h3>
            <p>{k.teks}</p>
            <ul>{k.poin.map((p) => <li key={p}>{p}</li>)}</ul>
          </li>
        ))}
      </ul>
      <div className="jalur kotak-isi">
        <h3>{pilih('Sembilan jalur skill yang bisa kamu latih', 'Nine skill tracks to practise')}</h3>
        <dl>{(Object.keys(JALUR) as Jalur[]).map((j) => <div key={j}><dt>{pilih(JALUR[j], JALUR_EN[j])}<b>{TANTANGAN.filter((c) => c.track === j).length}</b></dt><dd>{pilih(...JALUR_ISI[j])}</dd></div>)}</dl>
      </div>
    </>
  );
}

function Rating() {
  const [hari, setHari] = useState(21);
  const sisa = (d: number) => Math.max(0.35, 0.5 ** (d / 30));
  const nilai = Math.round(1000 * sisa(hari));
  return (
    <div className="rating">
      <div className="rating-angka">
        <output htmlFor="hari">{new Intl.NumberFormat(pilih('id-ID', 'en-US')).format(nilai)}</output>
        <p>{pilih(`sisa dari 1.000 poin setelah ${hari} hari tanpa latihan`, `left of 1,000 points after ${hari} days without practice`)}</p>
      </div>
      <div className="rating-batang" aria-hidden>{Array.from({ length: 31 }, (_, i) => <i key={i} data-pilih={Math.round(hari / 3) === i} style={{ height: `${sisa(i * 3) * 100}%` }} />)}</div>
      <label htmlFor="hari">{pilih('Geser: berapa hari kamu berhenti latihan?', 'Drag: how many days did you stop practising?')}</label>
      <input id="hari" type="range" min={0} max={90} step={1} value={hari} onChange={(e) => setHari(Number(e.target.value))} />
    </div>
  );
}

function Tanya() {
  const ISI = [
    [pilih('Apakah harus memasang sesuatu dulu?', 'Do I need to install anything?'), pilih('Tidak. Python, R, SQL, dan JavaScript berjalan di browsermu. Pemakaian pertama perlu mengunduh mesinnya sebentar, setelah itu lebih cepat.', 'No. Python, R, SQL, and JavaScript run in your browser. The first run downloads the engine, and it is quicker after that.')],
    [pilih('Saya belum pernah coding. Mulai dari mana?', 'I have never coded. Where do I start?'), pilih('Dari Modul Belajar Level 1. Materi pertamanya menampilkan teks ke layar, lalu naik pelan-pelan ke variable, function, dan seterusnya.', 'Start with Learning Modules Level 1. The first lesson prints text to the screen, then moves gradually to variables, functions, and beyond.')],
    [pilih('Saya sudah bisa coding. Apakah harus mengulang dari Tier 1?', 'I already code. Must I start at Tier 1?'), pilih(`Tidak. Kerjakan tes penempatan berisi ${SOAL_PENEMPATAN.length} soal, sekitar 8 menit. Hasilnya menunjukkan tier yang cocok untuk mulai.`, `No. Take the ${SOAL_PENEMPATAN.length}-question placement test, about 8 minutes. It shows which tier suits you.`)],
    [pilih('Bolehkah memakai AI saat mengerjakan?', 'Can I use AI while solving?'), pilih('Sebaiknya coba sendiri dulu, baru bandingkan dengan solusi referensi. Tempa dibuat supaya dasar coding-mu tetap kuat, juga kalau sehari-hari kamu bekerja dengan bantuan AI.', 'Try it yourself first, then compare with the reference solution. Tempa exists to keep your fundamentals strong, even if you work with AI every day.')],
    [pilih('Apakah dapat sertifikat?', 'Do I get a certificate?'), pilih('Ya, ada dua jenis. Sertifikat modul didapat setelah semua latihan di modul itu lulus. Sertifikat ujian akhir untuk Python & Data dan Rust didapat setelah lulus 30 soal yang dinilai di server. Semuanya punya kode yang bisa diperiksa siapa pun. Tidak ada pengawas, dan itu tertulis di sertifikatnya.', 'Yes, there are two kinds. You get a module certificate once every exercise in that module passes. The final exam certificates for Python & Data and Rust need a pass on 30 questions graded on the server. Each one carries a code anyone can check. Nothing is proctored, and the certificate says so.')],
    [pilih('Apakah progres saya tersimpan?', 'Is my progress saved?'), pilih('Skor latihan tersimpan di akunmu, jadi bisa dilanjutkan dari perangkat lain. Draf kode dan skor kuis modul hanya tersimpan di browser yang kamu pakai.', 'Practice scores are saved in your account, so you can continue on another device. Code drafts and module quiz scores stay in the browser you used.')],
    [pilih('Tersedia dalam bahasa Inggris?', 'Is it available in English?'), pilih('Menu dan visual tersedia dalam dua bahasa. Isi materi ditulis dalam bahasa Indonesia dan bisa diterjemahkan otomatis di Chrome desktop.', 'Menus and visuals come in both languages. Lessons are written in Indonesian and can be translated automatically in desktop Chrome.')],
  ];
  return <div className="tanya">{ISI.map(([t, j]) => <details key={t} className="kotak-isi"><summary>{t}</summary><p>{j}</p></details>)}</div>;
}

type Ajakan = { ke: string; label: string };

export function Mendarat({ info }: { info: InfoSaya }) {
  useJejak('depan', info.pengguna?.peran !== 'admin');
  const bahasa = useBahasa();
  const [hidup, tukarGerak] = useGerak();
  const akar = useRef<HTMLDivElement>(null);
  useParalaks(akar, hidup);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    if (!menu) return;
    const tutup = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === 'Escape' : !(e.target as Element).closest('.atas')) setMenu(false); };
    addEventListener('keydown', tutup); addEventListener('pointerdown', tutup);
    return () => { removeEventListener('keydown', tutup); removeEventListener('pointerdown', tutup); };
  }, [menu]);
  const MENU = [['#coba', pilih('Coba soal', 'Try it')], ['#alur', pilih('Cara kerja', 'How it works')], ['#tier', 'Tier'], ['#cara', pilih('Cara belajar', 'Ways to learn')], ['#rating', 'Rating'], ...(info.jual && info.jual.mode !== 'tutup' ? [['#harga', pilih('Harga', 'Pricing')]] : []), ['#tanya', pilih('Tanya jawab', 'FAQ')]];
  const terbuka = info.modePendaftaran !== 'undangan';
  const daftar: Ajakan = terbuka ? { ke: '/daftar', label: pilih('Buat akun', 'Create an account') } : { ke: '/masuk', label: pilih('Masuk ke Tempa', 'Sign in to Tempa') };
  useEffect(() => {
    const t = document.title;
    document.title = pilih('Tempa, latihan coding dari nol sampai riset', 'Tempa, coding practice from scratch to research');
    return () => { document.title = t; };
  }, [bahasa]);
  return (
    <div ref={akar} className="mendarat" translate="no" data-gerak={hidup ? 'hidup' : 'mati'}>
      <a className="lompat" href="#isi">{pilih('Lewati ke isi', 'Skip to content')}</a>
      <header className="atas">
        <Link to="/" className="atas-merek" aria-label="Tempa"><Logo className="atas-logo" /><span>Tempa</span></Link>
        <nav id="menu-utama" aria-label={pilih('Navigasi halaman', 'Page navigation')} data-buka={menu} onClick={() => setMenu(false)}>
          {MENU.map(([ke, label]) => <a key={ke} href={ke}>{label}</a>)}
          <button type="button" className="menu-gerak" role="switch" aria-checked={hidup} onClick={tukarGerak}>{hidup ? pilih('Hentikan animasi', 'Stop animation') : pilih('Jalankan animasi', 'Play animation')}</button>
        </nav>
        <div className="atas-alat">
          <button type="button" className="kotak kotak-gerak" role="switch" aria-checked={hidup} aria-label={pilih('Animasi halaman', 'Page animation')} title={hidup ? pilih('Hentikan animasi', 'Stop animation') : pilih('Jalankan animasi', 'Play animation')} onClick={tukarGerak}>
            <svg viewBox="0 0 10 10" width="16" height="16" aria-hidden fill="currentColor">{hidup ? <path d="M2 1h2v8H2zM6 1h2v8H6z" /> : <path d="M2 1h2v1h2v1h1v1h1v2H7v1H6v1H4v1H2z" />}</svg>
          </button>
          <button type="button" className="kotak" onClick={() => aturBahasa(bahasa === 'id' ? 'en' : 'id')} aria-label={bahasa === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}>{bahasa === 'id' ? 'EN' : 'ID'}</button>
          <Link className="tmb tmb-kecil" to="/masuk">{pilih('Masuk', 'Sign in')}</Link>
          <button type="button" className="kotak kotak-menu" aria-expanded={menu} aria-controls="menu-utama" aria-label={menu ? pilih('Tutup menu', 'Close menu') : pilih('Buka menu', 'Open menu')} onClick={() => setMenu((v) => !v)}><i /><i /><i /></button>
        </div>
      </header>

      <main id="isi">
        <Pembuka hidup={hidup} daftar={daftar} />
        <ul className="pita" aria-label={pilih('Bahasa yang tersedia', 'Available languages')}>{Object.values(BAHASA).map((b) => <li key={b}>{b}</li>)}</ul>

        <Rel hidup={hidup}>
          <section id="coba" className="bagian">
            <Latar alam="padang" pulau={[{ n: 1, sisi: 'kiri', atas: '34%' }, { n: 3, sisi: 'kanan', atas: '12%' }]} />
            <Stasiun>{pilih('Coba soal', 'Try it')}</Stasiun>
            <div className="kepala">
              <Judul bagian={[{ teks: pilih('Kode ini salah.', 'This code is wrong.') }, { teks: pilih('Bisa kamu perbaiki?', 'Can you fix it?'), plat: 'bara' }]} />
              <p>{pilih('Soal ini berjalan sungguhan di browsermu, tanpa akun. Tekan tombolnya, lihat tes mana yang gagal, lalu ubah kodenya sampai Pak Cek memberi cap lolos. Cara kerjanya sama persis dengan soal di dalam Tempa.', 'This problem really runs in your browser, no account needed. Press the button, see which tests fail, then edit the code until Pak Cek stamps it as passed. Problems inside Tempa work exactly the same way.')}</p>
            </div>
            <CobaSoal lanjut={daftar} />
            <ul className="catatan">
              <li className="kotak-isi"><h3>{pilih('Bug-nya mirip di dunia nyata', 'The bug is a realistic one')}</h3><p>{pilih('Data sensor hampir selalu bolong. Kode yang lupa menanganinya tetap jalan tanpa error, tetapi angkanya salah.', 'Sensor data almost always has gaps. Code that ignores them still runs without an error, but the number is wrong.')}</p></li>
              <li className="kotak-isi"><h3>{pilih('Kasus tepi ikut diuji', 'Edge cases are tested too')}</h3><p>{pilih('Lolos untuk data yang rapi saja belum cukup. Tesnya juga mencoba daftar kosong dan sensor yang mati semua.', 'Passing on tidy data is not enough. The tests also try an empty list and a set of dead sensors.')}</p></li>
              <li className="kotak-isi"><h3>{pilih('Kodemu tidak dikirim', 'Your code stays with you')}</h3><p>{pilih('Soal ini dijalankan di perangkatmu sendiri, di ruang terpisah dari halaman. Jadi bebas saja mencoba dan salah.', 'This problem runs on your own device, in a space separate from the page. Feel free to experiment and get it wrong.')}</p></li>
            </ul>
          </section>

          <section id="alur" className="bagian">
            <Latar alam="hutan" pulau={[{ n: 2, sisi: 'kanan', atas: '22%' }]} />
            <Stasiun kanan>{pilih('Cara kerja', 'How it works')}</Stasiun>
            <div className="kepala">
              <Judul bagian={[{ teks: pilih('Satu soal,', 'One problem,') }, { teks: pilih('empat langkah', 'four steps'), plat: 'toska' }]} />
              <p>{pilih('Tantangan di Tempa bukan pilihan ganda. Kamu membaca masalahnya, menulis kodenya, dan langsung tahu hasilnya benar atau belum.', 'Tempa challenges are not multiple choice. You read the problem, write the code, and find out right away whether it works.')}</p>
            </div>
            <Alur />
          </section>

          <Tier />

          <section id="cara" className="bagian">
            <Latar alam="pelabuhan" pulau={[{ n: 1, sisi: 'kanan', atas: '30%' }, { n: 3, sisi: 'kiri', atas: '52%' }]} />
            <Stasiun kanan>{pilih('Cara belajar', 'Ways to learn')}</Stasiun>
            <div className="kepala">
              <Judul bagian={[{ teks: pilih('Bosan soal biasa?', 'Tired of plain drills?') }, { teks: pilih('Ganti caranya', 'Switch it up'), plat: 'toska' }]} />
              <p>{pilih('Selain tantangan bertier, ada empat cara belajar lain. Hari ini mau membaca cerita, besok mau membongkar model deteksi, silakan. Progres semuanya tersimpan di akun yang sama.', 'Beyond the tiered challenges there are four other ways to learn. Read a story today, take a detection model apart tomorrow. All your progress stays in the same account.')}</p>
            </div>
            <CaraBelajar />
          </section>

          <section id="rating" className="bagian">
            <Latar alam="karat" pulau={[{ n: 2, sisi: 'kiri', atas: '20%' }]} />
            <Stasiun>Rating</Stasiun>
            <div className="kepala">
              <Judul bagian={[{ teks: pilih('Skill yang didiamkan', 'Unused skills') }, { teks: pilih('bisa berkarat', 'get rusty'), plat: 'kuning' }]} />
              <p>{pilih('Tempa Rating berkurang separuh setiap 30 hari tanpa latihan, lalu berhenti turun di 35%. Hitungannya terpisah untuk tiap bahasa, jadi kelihatan kalau Python-mu masih tajam tetapi SQL-mu mulai berkarat. Begitu latihan lagi, nilainya pulih.', 'Your Tempa Rating halves for every 30 days without practice and stops falling at 35%. It is tracked per language, so you can see when your Python is still sharp but your SQL is getting rusty. Practise again and it recovers.')}</p>
            </div>
            <div className="rating-baris">
              <Rating />
              <dl className="kotak-isi">
                <div><dt>{pilih('Pengingat di laptop', 'Reminders on your laptop')}</dt><dd>{pilih('Pilih hari dan jamnya, lalu Tempa mengingatkan lewat notifikasi atau Google Calendar. Bisa juga dibuka otomatis oleh Windows, macOS, atau Linux.', 'Pick the days and time and get reminded by notification or Google Calendar. Windows, macOS, or Linux can also open Tempa for you.')}</dd></div>
                <div><dt>{pilih('Sesi fokus', 'Focus sessions')}</dt><dd>{pilih('Timer yang berhenti sendiri saat kamu pindah ke aplikasi lain.', 'A timer that pauses by itself when you switch to another app.')}</dd></div>
                <div><dt>{pilih('Tes penempatan', 'Placement test')}</dt><dd>{pilih('Sudah pernah belajar? Jawab beberapa soal dan mulai dari tier yang sesuai.', 'Already experienced? Answer a few questions and start at the right tier.')}</dd></div>
              </dl>
            </div>
            <aside className="tim">
              <img src="/img/mendarat/lori.webp" alt="" width={360} height={260} loading="lazy" />
              <div>
                <h3>{pilih('Untuk kelas, tim, dan perusahaan', 'For classes, teams, and companies')}</h3>
                <p>{pilih('Undang anggota, atur peran mentor dan pelajar, lalu pantau progres semuanya di satu halaman.', 'Invite members, assign mentor and learner roles, and follow everyone’s progress on one page.')}</p>
              </div>
              <a className="tmb" href={tautanKontak(info.jual?.kontak ?? '', pilih('Halo, saya mau bertanya soal lisensi Tempa untuk tim.', 'Hello, I would like to ask about a Tempa team licence.'))?.url ?? GITHUB} target="_blank" rel="noopener noreferrer">{pilih('Tanya soal lisensi', 'Ask about licensing')}</a>
            </aside>
          </section>

          {info.jual && info.jual.mode !== 'tutup' && (
            <section id="harga" className="bagian">
              <Latar alam="padang" />
              <Stasiun>{pilih('Harga', 'Pricing')}</Stasiun>
              <div className="kepala">
                <Judul bagian={[{ teks: pilih('Mulai gratis.', 'Start for free.') }, { teks: pilih('Lanjut kalau cocok', 'Go on if it fits'), plat: 'biru' }]} />
                <p>{info.jual.mode === 'buka' ? pilih('Coba dulu isi gratisnya sampai yakin. Reguler untuk belajar dari dasar, Pro untuk semua isi.', 'Use the free content until you are sure. Regular covers learning from the basics, Pro opens everything.') : pilih('Pembayaran belum dibuka. Ini rencana harganya, dan kamu bisa ikut daftar tunggu.', 'Payments are not open yet. These are the planned prices, and you can join the waitlist.')}</p>
              </div>
              <Harga info={info} />
            </section>
          )}

          <section id="tanya" className="bagian">
            <Latar alam="gunung" />
            <Stasiun kanan>{pilih('Tanya jawab', 'FAQ')}</Stasiun>
            <div className="kepala">
              <Judul bagian={[{ teks: pilih('Masih ragu?', 'Still unsure?') }, { teks: pilih('Cek ini dulu', 'Check here first'), plat: 'bara' }]} />
              <p>{pilih('Hal-hal yang paling sering jadi pertimbangan sebelum mulai latihan di Tempa.', 'What people usually want to know before they start practising with Tempa.')}</p>
            </div>
            <Tanya />
          </section>
        </Rel>
      </main>

      <section className="akhir">
        <Latar alam="padang" awan={false} />
        <div className="akhir-isi">
          <div className="akhir-ajak">
            <Judul bagian={[{ teks: pilih('Besinya sudah panas.', 'The iron is hot.') }, { teks: pilih('Giliranmu', 'Your turn'), plat: 'bara' }]} />
            <p>{terbuka
              ? info.modePendaftaran === 'persetujuan' ? pilih('Buat akun, tunggu persetujuan admin, lalu mulai dari tier yang cocok.', 'Create an account, wait for admin approval, then start at the tier that fits.') : pilih('Buat akun, lalu mulai dari tier yang cocok untukmu.', 'Create an account and start at the tier that fits you.')
              : pilih('Akun baru dibuat lewat tautan undangan dari admin. Sudah punya akun? Langsung masuk.', 'New accounts are created through an invitation link from an admin. Already have one? Sign in.')}</p>
            <Link className="tmb tmb-biru" to={daftar.ke}>{daftar.label}</Link>
          </div>
          <GimTempa />
        </div>
        <div className="akhir-kredit">
          <p>{pilih('Gaya tampilan halaman ini terinspirasi dari situs ', 'The look of this page is inspired by the ')}<TautVoxel ke="https://www.gdgocipb.com/" teks="GDGoC IPB" />{pilih('. Terima kasih untuk tim pembuatnya.', ' website. Thank you to the team behind it.')}</p>
          <TautanDokumen />
          <Kredit />
        </div>
      </section>
    </div>
  );
}
