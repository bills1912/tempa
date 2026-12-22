import { useEffect, useRef, useState } from 'react';
import { pilih, useBahasa } from '../lib/bahasa';

const LEBAR = [0.3, 0.24, 0.19, 0.15];
const CEPAT = [0.62, 0.78, 0.94, 1.12];
const REKOR = 'tempa-rekor-gim';
const bacaRekor = () => { try { return Number(localStorage.getItem(REKOR)) || 0; } catch { return 0; } };

export function GimTempa() {
  useBahasa();
  const [main, setMain] = useState(false);
  const [tahap, setTahap] = useState(0);
  const [jumlah, setJumlah] = useState(0);
  const [pukul, setPukul] = useState(0);
  const [kabar, setKabar] = useState<'panas' | 'dingin' | 'pas' | null>(null);
  const [rekor, setRekor] = useState(bacaRekor);
  const jarum = useRef<HTMLSpanElement>(null);
  const tombol = useRef<HTMLButtonElement>(null);
  const posisi = useRef(0);
  const selesai = tahap >= LEBAR.length;

  useEffect(() => {
    if (!main || selesai) return;
    let raf = 0, t = 0, lalu = performance.now();
    const jalan = (kini: number) => {
      t += Math.min(0.05, (kini - lalu) / 1000) * CEPAT[tahap];
      lalu = kini;
      posisi.current = 1 - Math.abs((t % 2) - 1);
      if (jarum.current) jarum.current.style.left = `${posisi.current * 100}%`;
      raf = requestAnimationFrame(jalan);
    };
    raf = requestAnimationFrame(jalan);
    return () => cancelAnimationFrame(raf);
  }, [main, tahap, selesai]);

  useEffect(() => {
    if (!pukul) return;
    const id = setTimeout(() => setPukul(0), 190);
    return () => clearTimeout(id);
  }, [pukul]);

  const aksi = () => {
    if (!main || selesai) { setMain(true); setTahap(0); setJumlah(0); setKabar(null); return; }
    const p = posisi.current, d = p - 0.62;
    const n = jumlah + 1;
    setJumlah(n); setPukul(n);
    if (Math.abs(d) > LEBAR[tahap] / 2) { setKabar(d > 0 ? 'panas' : 'dingin'); return; }
    setKabar('pas'); setTahap(tahap + 1);
    if (tahap + 1 === LEBAR.length && (!rekor || n < rekor)) { setRekor(n); try { localStorage.setItem(REKOR, String(n)); } catch { /* */ } }
  };

  const teks = selesai ? pilih(`Dari bijih jadi satelit dalam ${jumlah} pukulan.`, `From ore to satellite in ${jumlah} strikes.`)
    : !main ? pilih('Pukul saat suhunya pas. Empat pukulan tepat, bijihnya jadi satelit.', 'Strike when the heat is right. Four good strikes turn ore into a satellite.')
    : kabar === 'dingin' ? pilih('Masih dingin. Tunggu sampai masuk bidang oranye.', 'Too cold. Wait for the orange band.')
    : kabar === 'panas' ? pilih('Kepanasan. Pukul lebih cepat.', 'Too hot. Strike sooner.')
    : kabar === 'pas' ? pilih('Pas! Bidangnya sekarang lebih sempit.', 'Right on! The band is narrower now.')
    : pilih('Tunggu jarumnya masuk bidang oranye, lalu pukul.', 'Wait for the needle to reach the orange band, then strike.');
  const lebar = LEBAR[Math.min(tahap, LEBAR.length - 1)];

  return (
    <div className="gim">
      <div className="gim-adegan">
        <img src={`/img/mendarat/bara-${pukul ? 'pukul' : 'angkat'}.webp`} alt="" width={300} height={300} loading="lazy" />
        <img src="/img/mendarat/bara-pukul.webp" alt="" hidden />
        <div key={tahap} className={cxPas(kabar)}><img src={`/img/mendarat/tier-${tahap + 1}.webp`} alt="" width={250} height={250} loading="lazy" /></div>
      </div>
      <div className="gim-suhu" aria-hidden>
        <span className="gim-bidang" style={{ left: `${(0.62 - lebar / 2) * 100}%`, width: `${lebar * 100}%` }} />
        <span ref={jarum} className="gim-jarum" />
      </div>
      <p role="status">{teks}</p>
      <div className="gim-aksi">
        <button ref={tombol} type="button" className="tmb tmb-bara" onClick={aksi}>{!main ? pilih('Mulai menempa', 'Start forging') : selesai ? pilih('Tempa lagi', 'Forge again') : pilih('Pukul', 'Strike')}</button>
        {main && !selesai && <span className="gim-kunci">{matchMedia('(pointer: coarse)').matches ? pilih('Ketuk tombolnya saat pas', 'Tap the button on time') : pilih('Klik, atau tekan Spasi', 'Click, or press Space')}</span>}
        {rekor > 0 && <span className="gim-kunci">{pilih(`Rekormu: ${rekor} pukulan`, `Your best: ${rekor} strikes`)}</span>}
      </div>
    </div>
  );
}
const cxPas = (k: string | null) => (k === 'pas' ? 'gim-hasil gim-pas' : 'gim-hasil');
