import '@fontsource/jersey-15';
import './mendarat.css';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { aturBahasa, pilih, useBahasa } from '../lib/bahasa';
import type { InfoSaya } from '../lib/types';
import { BAHASA, KISAH, SAGA, TANTANGAN, TIER, DAFTAR_TIER, POIN } from '../../shared/kurikulum/index.ts';
import { MODUL } from '../../shared/modul/index.ts';
import { KURSUS, pelajaranKursus } from '../../shared/akademi/index.ts';
import { Logo } from '../components/Logo';
import { Kredit, PEMBUAT } from '../components/Kredit';
import { Rel } from './Rel';
import { CobaSoal } from './CobaSoal';
import { GimTempa } from './GimTempa';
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
const WARNA_TIER = ['#5c6896', '#ffb928', '#2c5cf0', '#16ab8f', '#ff6420'];

function useGerak() {
  const [hidup, setHidup] = useState(() => {
    try { const v = localStorage.getItem('tempa-gerak'); if (v) return v === '1'; } catch { /* */ }
    return !matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  return [hidup, () => setHidup((v) => { try { localStorage.setItem('tempa-gerak', v ? '0' : '1'); } catch { /* */ } return !v; })] as const;
}

function Judul({ awal, plat, warna, h = 2 }: { awal: string; plat: string; warna: string; h?: 1 | 2 }) {
  const H = h === 1 ? 'h1' : 'h2';
  return <H className="judul"><span>{awal}</span> <span className={`plat plat-${warna}`}>{plat}</span></H>;
}
const Stasiun = ({ children, kanan }: { children: ReactNode; kanan?: boolean }) => <p data-stasiun className={kanan ? 'stasiun stasiun-kanan' : 'stasiun'}><span>{children}</span></p>;

function Pembuka({ hidup, daftar }: { hidup: boolean; daftar: Ajakan }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const wadah = useRef<HTMLElement>(null);
  const panggung = useRef<Panggung | null>(null);
  const [siap, setSiap] = useState(false);
  const mau = useRef(hidup);
  const tampak = useRef(true);
  const atur = () => panggung.current?.jalan(mau.current && tampak.current && !document.hidden);
  useEffect(() => { mau.current = hidup; atur(); }, [hidup]);
  useEffect(() => {
    if (!hidup || panggung.current || matchMedia('(max-width: 767px)').matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
    let batal = false;
    const id = setTimeout(() => {
      import('./voxel/bengkel').then(({ pasangBengkel }) => {
        if (batal || !kanvas.current) return;
        panggung.current = pasangBengkel(kanvas.current, { siap: () => setSiap(true), lambat: () => setSiap(false) });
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
    <section ref={wadah} className="pembuka" onPointerDown={(e) => { if (!(e.target as Element).closest('a,button')) panggung.current?.pukul(); }}>
      <img className="pembuka-latar" src="/img/mendarat/hero.webp" fetchPriority="high" width={1920} height={1080}
        alt={pilih('Bengkel voxel Tempa: Bara si bara api menempa logam panas di landasan, Pak Cek si burung hantu mengawasi dari atas balok kode', 'The Tempa voxel workshop: Bara the ember hammers hot metal on an anvil while Pak Cek the owl watches from a stack of code blocks')}
        style={{ opacity: siap ? 0 : 1 }} />
      <canvas ref={kanvas} aria-hidden style={{ opacity: siap ? 1 : 0 }} />
      <div className="pembuka-isi">
        <h1 className="judul judul-besar"><span className="plat plat-biru">{pilih('Tempa skill coding', 'Forge your coding')}</span> <span className="plat plat-bara">{pilih('dari nol', 'from scratch')}</span></h1>
        <p className="pembuka-sub">{pilih('Tulis kodenya sendiri, jalankan di browser, lalu lihat tesnya lolos atau ditolak. Untuk data science, computer vision, dan AI engineering.', 'Write the code yourself, run it in the browser, and see whether the tests pass. For data science, computer vision, and AI engineering.')}</p>
        <div className="pembuka-aksi">
          <a className="tmb tmb-bara" href="#coba">{pilih('Coba satu soal', 'Try one problem')}</a>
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
    <div className="tier">
      <ol ref={daftar}>
        {DAFTAR_TIER.map((t) => (
          <li key={t} data-tier={t} style={{ '--w': WARNA_TIER[t - 1] } as React.CSSProperties}>
            <img className="tier-kecil" src={`/img/mendarat/tier-${t}.webp`} alt="" width={640} height={640} loading="lazy" />
            <h3><b>{t}</b>{nama(t)}</h3>
            <p>{pilih(`${TIER[t].sub}. ${TANTANGAN.filter((c) => c.tier === t).length} tantangan, ${POIN[t]} poin per tantangan.`, `${TIER_EN[t][1]}. ${TANTANGAN.filter((c) => c.tier === t).length} challenges, ${POIN[t]} points each.`)}</p>
            <ul>{CONTOH[t].map(([a, b]) => <li key={a}>{pilih(a, b)}</li>)}</ul>
          </li>
        ))}
      </ol>
      <figure className="tier-besar" aria-hidden style={{ '--w': WARNA_TIER[aktif - 1] } as React.CSSProperties}>
        <figcaption><b>{aktif}</b>{nama(aktif)}</figcaption>
        <div>{DAFTAR_TIER.map((t) => <img key={t} src={`/img/mendarat/tier-${t}.webp`} alt="" width={640} height={640} loading="lazy" data-aktif={t === aktif} />)}</div>
        <span className="tier-tangga">{DAFTAR_TIER.map((t) => <i key={t} data-isi={t <= aktif} />)}</span>
      </figure>
    </div>
  );
}

function CaraBelajar() {
  const python = MODUL.filter((m) => m.bahasa === 'python').length, rust = MODUL.filter((m) => m.bahasa === 'rust').length;
  const task = MODUL.reduce((n, m) => n + m.pelajaran.length, 0);
  const pelajaran = KURSUS.reduce((n, k) => n + pelajaranKursus(k).length, 0);
  const KARTU = [
    { g: 'cerita', w: 'biru', judul: pilih('Mode Cerita', 'Story Mode'), teks: pilih(`${KISAH.length} misi dalam ${SAGA.length} cerita. Gerakkan robot gudang, olah citra satelit, atau lacak pencuri lewat log akses. Kodemu menggerakkan adegan 3D-nya.`, `${KISAH.length} missions across ${SAGA.length} stories. Drive a warehouse robot, process satellite images, or trace a thief through access logs. Your code moves the 3D scene.`) },
    { g: 'modul', w: 'bara', judul: pilih('Modul Belajar', 'Learning Modules'), teks: pilih(`Mulai dari baris pertama: ${python} modul Python dan ${rust} modul Rust. Baca materinya, mainkan visualnya, lalu kerjakan ${task} task yang dicek satu per satu.`, `Start from line one: ${python} Python modules and ${rust} Rust modules. Read, play with the visuals, then work through ${task} individually checked tasks.`) },
    { g: 'akademi', w: 'toska', judul: pilih('Akademi', 'Academy'), teks: pilih(`${KURSUS.length} kursus, ${pelajaran} pelajaran: graph database dengan RDF dan SPARQL, serta bedah RF-DETR untuk deteksi sawit.`, `${KURSUS.length} courses, ${pelajaran} lessons: graph databases with RDF and SPARQL, and a full teardown of RF-DETR for oil palm detection.`) },
    { g: 'visualizer', w: 'kuning', judul: pilih('Visualizer Model', 'Model Visualizer'), teks: pilih('Lihat gambar berubah jadi kotak deteksi, lapis demi lapis, di RF-DETR dan YOLO26. Modelmu sendiri juga bisa diunggah.', 'Watch an image become detection boxes, layer by layer, in RF-DETR and YOLO26. You can upload your own model too.') },
  ];
  return (
    <ul className="cara">
      {KARTU.map((k) => (
        <li key={k.g} className={`cara-${k.w}`}>
          <div><img src={`/img/mendarat/${k.g}.webp`} alt="" width={640} height={640} loading="lazy" /></div>
          <h3>{k.judul}</h3>
          <p>{k.teks}</p>
        </li>
      ))}
    </ul>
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

type Ajakan = { ke: string; label: string };

export function Mendarat({ info }: { info: InfoSaya }) {
  const bahasa = useBahasa();
  const [hidup, tukarGerak] = useGerak();
  const terbuka = info.modePendaftaran !== 'undangan';
  const daftar: Ajakan = terbuka ? { ke: '/daftar', label: pilih('Buat akun', 'Create an account') } : { ke: '/masuk', label: pilih('Masuk ke Tempa', 'Sign in to Tempa') };
  useEffect(() => {
    const t = document.title;
    document.title = pilih('Tempa, latihan coding dari nol sampai riset', 'Tempa, coding practice from scratch to research');
    return () => { document.title = t; };
  }, [bahasa]);
  return (
    <div className="mendarat" translate="no" data-gerak={hidup ? 'hidup' : 'mati'}>
      <a className="lompat" href="#isi">{pilih('Lewati ke isi', 'Skip to content')}</a>
      <header className="atas">
        <Link to="/" className="atas-merek" aria-label="Tempa"><Logo className="atas-logo" /><span>Tempa</span></Link>
        <nav aria-label={pilih('Navigasi halaman', 'Page navigation')}>
          <a href="#coba">{pilih('Coba soal', 'Try it')}</a>
          <a href="#tier">Tier</a>
          <a href="#cara">{pilih('Cara belajar', 'Ways to learn')}</a>
          <a href="#rating">Rating</a>
        </nav>
        <div className="atas-alat">
          <button type="button" className="kotak kotak-gerak" role="switch" aria-checked={hidup} aria-label={pilih('Animasi halaman', 'Page animation')} title={hidup ? pilih('Hentikan animasi', 'Stop animation') : pilih('Jalankan animasi', 'Play animation')} onClick={tukarGerak}>
            <svg viewBox="0 0 10 10" width="16" height="16" aria-hidden fill="currentColor">{hidup ? <path d="M2 1h2v8H2zM6 1h2v8H6z" /> : <path d="M2 1h2v1h2v1h1v1h1v2H7v1H6v1H4v1H2z" />}</svg>
          </button>
          <button type="button" className="kotak" onClick={() => aturBahasa(bahasa === 'id' ? 'en' : 'id')} aria-label={bahasa === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'}>{bahasa === 'id' ? 'EN' : 'ID'}</button>
          <Link className="tmb tmb-kecil" to="/masuk">{pilih('Masuk', 'Sign in')}</Link>
        </div>
      </header>

      <main id="isi">
        <Pembuka hidup={hidup} daftar={daftar} />
        <ul className="pita" aria-label={pilih('Bahasa yang tersedia', 'Available languages')}>{Object.values(BAHASA).map((b) => <li key={b}>{b}</li>)}</ul>

        <Rel hidup={hidup}>
          <section id="coba" className="bagian">
            <Stasiun>{pilih('Coba soal', 'Try it')}</Stasiun>
            <div className="kepala">
              <Judul awal={pilih('Kode ini salah.', 'This code is wrong.')} plat={pilih('Bisa kamu perbaiki?', 'Can you fix it?')} warna="bara" />
              <p>{pilih('Soal ini berjalan sungguhan di browsermu, tanpa akun. Yang memeriksa Pak Cek, sama seperti di dalam Tempa.', 'This problem really runs in your browser, no account needed. Pak Cek does the checking, just like inside Tempa.')}</p>
            </div>
            <CobaSoal lanjut={daftar} />
          </section>

          <section id="tier" className="bagian">
            <Stasiun kanan>{pilih('Lima tier', 'Five tiers')}</Stasiun>
            <div className="kepala">
              <Judul awal={pilih('Dari bijih mentah', 'From raw ore')} plat={pilih('sampai mengorbit', 'to orbit')} warna="biru" />
              <p>{pilih(`${TANTANGAN.length} tantangan disusun dalam lima tier. Kuasai 70% poin sebuah tier untuk mendapat sertifikatnya.`, `${TANTANGAN.length} challenges arranged in five tiers. Earn 70% of a tier's points to get its certificate.`)}</p>
            </div>
            <Tier />
          </section>

          <section id="cara" className="bagian">
            <Stasiun>{pilih('Cara belajar', 'Ways to learn')}</Stasiun>
            <div className="kepala">
              <Judul awal={pilih('Bosan soal biasa?', 'Tired of plain drills?')} plat={pilih('Ganti caranya', 'Switch it up')} warna="toska" />
              <p>{pilih('Empat cara belajar di luar tantangan bertier. Pindah kapan saja, progresnya tetap tersimpan.', 'Four ways to learn beyond the tiered challenges. Switch any time and keep your progress.')}</p>
            </div>
            <CaraBelajar />
          </section>

          <section id="rating" className="bagian">
            <Stasiun kanan>Rating</Stasiun>
            <div className="kepala">
              <Judul awal={pilih('Skill yang didiamkan', 'Unused skills')} plat={pilih('bisa berkarat', 'get rusty')} warna="kuning" />
              <p>{pilih('Tempa Rating turun kalau kamu lama tidak menulis kode, dan naik lagi begitu kamu kembali latihan.', 'Your Tempa Rating drops when you stop writing code and climbs back once you practise again.')}</p>
            </div>
            <div className="rating-baris">
              <Rating />
              <dl>
                <div><dt>{pilih('Pengingat di laptop', 'Reminders on your laptop')}</dt><dd>{pilih('Pilih hari dan jamnya. Bisa lewat notifikasi, kalender, atau jadwal di Windows, macOS, dan Linux.', 'Pick the days and time. Use notifications, your calendar, or a scheduled job on Windows, macOS, or Linux.')}</dd></div>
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
              <a className="tmb" href={GITHUB} target="_blank" rel="noopener noreferrer">{pilih('Tanya soal lisensi', 'Ask about licensing')}</a>
            </aside>
          </section>
        </Rel>
      </main>

      <section className="akhir">
        <div className="akhir-isi">
          <div className="akhir-ajak">
            <Judul awal={pilih('Besinya sudah panas.', 'The iron is hot.')} plat={pilih('Giliranmu', 'Your turn')} warna="bara" />
            <p>{terbuka
              ? info.modePendaftaran === 'persetujuan' ? pilih('Buat akun, tunggu persetujuan admin, lalu mulai dari tier yang cocok.', 'Create an account, wait for admin approval, then start at the tier that fits.') : pilih('Buat akun, lalu mulai dari tier yang cocok untukmu.', 'Create an account and start at the tier that fits you.')
              : pilih('Akun baru dibuat lewat tautan undangan dari admin. Sudah punya akun? Langsung masuk.', 'New accounts are created through an invitation link from an admin. Already have one? Sign in.')}</p>
            <Link className="tmb tmb-biru" to={daftar.ke}>{daftar.label}</Link>
          </div>
          <GimTempa />
        </div>
        <Kredit className="akhir-kredit" />
      </section>
    </div>
  );
}
