import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { sampulTerbuka } from '../lib/sampul';

const GLIF = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789#{}<>';
const JEDA = 34, PUTAR = 340;
type Bagian = { teks: string; plat?: string };

function Gulung({ teks, mulai, jalan }: { teks: string; mulai: number; jalan: boolean }) {
  let n = 0;
  return teks.split(' ').map((kata, k) => (
    <span key={k}>{k > 0 && ' '}<span className="gulung-kata">{[...kata].map((h, i) => {
      const u = n++;
      return (
        <span key={i} className="gulung" style={{ '--t': `${mulai + u * JEDA}ms` } as CSSProperties}>{h}
          {jalan && <span className="gulung-celah"><span className="gulung-pita">{[0, 1, 2, 3].map((g) => <b key={g}>{GLIF[(u * 7 + g * 11 + h.charCodeAt(0)) % GLIF.length]}</b>)}<b>{h}</b></span></span>}
        </span>
      );
    })}</span></span>
  ));
}

export function Judul({ bagian, h = 2, besar, pembuka }: { bagian: Bagian[]; h?: 1 | 2; besar?: boolean; pembuka?: boolean }) {
  const el = useRef<HTMLHeadingElement>(null);
  const [tahap, setTahap] = useState<'tunggu' | 'jalan' | 'selesai'>('tunggu');
  let t = 0;
  const jadwal = bagian.map((b) => {
    const cap = b.plat ? t : 0, mulai = b.plat ? t + 170 : t;
    t = mulai + b.teks.length * JEDA + (b.plat ? 60 : 120);
    return { cap, mulai };
  });
  const total = t + PUTAR + 160;

  useEffect(() => {
    if (tahap !== 'tunggu') return;
    if (el.current!.closest<HTMLElement>('.mendarat')?.dataset.gerak === 'mati') { setTahap('selesai'); return; }
    let batal = false;
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      void sampulTerbuka.then(() => { if (!batal) setTahap('jalan'); });
    }, pembuka ? {} : { rootMargin: '0px 0px -12% 0px', threshold: 0.4 });
    o.observe(el.current!);
    return () => { batal = true; o.disconnect(); };
  }, [tahap, pembuka]);
  useEffect(() => {
    if (tahap !== 'jalan') return;
    const id = setTimeout(() => setTahap('selesai'), total);
    return () => clearTimeout(id);
  }, [tahap, total]);

  const H = h === 1 ? 'h1' : 'h2';
  return (
    <H ref={el} className={besar ? 'judul judul-besar' : 'judul'} data-tahap={tahap} aria-label={bagian.map((b) => b.teks).join(' ')}>
      {bagian.map((b, i) => (
        <span key={i} aria-hidden className={b.plat && `plat plat-${b.plat}`} style={{ '--cap': `${jadwal[i].cap}ms` } as CSSProperties}>
          {tahap === 'selesai' ? b.teks : <Gulung teks={b.teks} mulai={jadwal[i].mulai} jalan={tahap === 'jalan'} />}
          {b.plat && tahap === 'jalan' && <span className="debu">{Array.from({ length: 10 }, (_, d) => <i key={d} style={{ '--x': `${(d % 5) * 9 - 18}px`, left: `${d * 11}%`, top: d % 2 ? '100%' : '0', '--y': `${d % 2 ? 16 + (d * 5) % 14 : -16 - (d * 5) % 14}px` } as CSSProperties} />)}</span>}
        </span>
      ))}
    </H>
  );
}

export function Stasiun({ children, kanan }: { children: ReactNode; kanan?: boolean }) {
  const el = useRef<HTMLParagraphElement>(null);
  const [cap, setCap] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setCap(true); o.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' });
    o.observe(el.current!);
    return () => o.disconnect();
  }, []);
  return <p ref={el} data-stasiun data-cap={cap} className={kanan ? 'stasiun stasiun-kanan' : 'stasiun'}><span>{children}</span></p>;
}
