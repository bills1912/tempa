import { useEffect, useRef, useState, type ReactNode } from 'react';

type Titik = [number, number];
type Kunci = { y: number; l: number };
type Jalur = { w: number; h: number; tengah: string; kiri: string; kanan: string; kunci: Kunci[]; titik: Titik[]; panjang: number; skala: number };

const ke = (p: Titik[]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');

function geser(p: Titik[], d: number): Titik[] {
  const normal = (a: Titik, b: Titik): Titik => { const x = Math.sign(b[0] - a[0]), y = Math.sign(b[1] - a[1]); return [-y, x]; };
  return p.map((q, i) => {
    const a = i ? normal(p[i - 1], q) : [0, 0], b = i < p.length - 1 ? normal(q, p[i + 1]) : [0, 0];
    return [q[0] + d * (a[0] + b[0]), q[1] + d * (a[1] + b[1])];
  });
}

export function Rel({ children, hidup }: { children: ReactNode; hidup: boolean }) {
  const wadah = useRef<HTMLDivElement>(null);
  const lori = useRef<SVGGElement>(null);
  const badan = useRef<SVGGElement>(null);
  const panas = useRef<SVGPathElement>(null);
  const [j, setJ] = useState<Jalur | null>(null);

  useEffect(() => {
    const el = wadah.current!;
    const ukur = () => {
      const w = el.clientWidth, h = el.clientHeight, kecil = w < 1024;
      const m = kecil ? 13 : Math.max(34, (w - 1640) / 2);
      const y = [...el.querySelectorAll<HTMLElement>('[data-stasiun]')].map((s) => Math.round(s.getBoundingClientRect().top - el.getBoundingClientRect().top + s.offsetHeight / 2));
      const titik: Titik[] = [[m, -4]];
      const kunci: Kunci[] = [{ y: -4, l: 0 }];
      let l = 0, sisi = m;
      const lebar = w - 2 * m;
      for (const t of y) {
        l += t - titik[titik.length - 1][1];
        titik.push([sisi, t]); kunci.push({ y: t - 90, l });
        sisi = sisi === m ? w - m : m;
        l += lebar;
        titik.push([sisi, t]); kunci.push({ y: t + 150, l });
      }
      l += h - titik[titik.length - 1][1];
      titik.push([sisi, h]); kunci.push({ y: h, l });
      setJ({ w, h, titik, kunci, panjang: l, tengah: ke(titik), kiri: ke(geser(titik, -6)), kanan: ke(geser(titik, 6)), skala: kecil ? 0.72 : 1 });
    };
    const o = new ResizeObserver(ukur);
    o.observe(el);
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    if (!j) return;
    let raf = 0, sudut = 0;
    const atur = () => {
      raf = 0;
      if (!wadah.current) return;
      const y = innerHeight * 0.5 - wadah.current.getBoundingClientRect().top;
      let l = 0;
      for (let i = 1; i < j.kunci.length; i++) {
        const a = j.kunci[i - 1], b = j.kunci[i];
        if (y >= b.y) { l = b.l; continue; }
        if (y > a.y) l = Math.max(l, a.l + (b.l - a.l) * ((y - a.y) / (b.y - a.y)));
        break;
      }
      let sisa = l, x = j.titik[0][0], t = j.titik[0][1], arah = 90;
      for (let i = 1; i < j.titik.length; i++) {
        const [ax, ay] = j.titik[i - 1], [bx, by] = j.titik[i];
        const p = Math.abs(bx - ax) + Math.abs(by - ay);
        const u = Math.min(1, sisa / p);
        x = ax + (bx - ax) * u; t = ay + (by - ay) * u;
        arah = by !== ay ? 90 : bx > ax ? 0 : 180;
        if (sisa <= p) break;
        sisa -= p;
      }
      sudut = arah;
      lori.current?.setAttribute('transform', `translate(${x} ${t})`);
      badan.current?.setAttribute('style', `transform: rotate(${sudut}deg) scale(${j.skala})`);
      panas.current?.setAttribute('stroke-dasharray', `${l} ${j.panjang}`);
    };
    const minta = () => { raf ||= requestAnimationFrame(atur); };
    atur();
    addEventListener('scroll', minta, { passive: true });
    addEventListener('resize', minta);
    return () => { removeEventListener('scroll', minta); removeEventListener('resize', minta); cancelAnimationFrame(raf); };
  }, [j]);

  const k = j?.skala ?? 1;
  return (
    <div ref={wadah} className="rel-wadah">
      {j && (
        <svg className="rel" width={j.w} height={j.h} viewBox={`0 0 ${j.w} ${j.h}`} aria-hidden fill="none">
          <path d={j.tengah} stroke="#c9d4ee" strokeWidth={34 * k} />
          <path d={j.tengah} stroke="#8a5836" strokeWidth={26 * k} strokeDasharray="6 9" />
          <path ref={panas} d={j.tengah} stroke="#ff6420" strokeWidth={4} strokeDasharray={`0 ${j.panjang}`} />
          <path d={j.kiri} stroke="#1a2045" strokeWidth={3} />
          <path d={j.kanan} stroke="#1a2045" strokeWidth={3} />
          <g ref={lori}>
            <g ref={badan} className={hidup ? 'lori' : undefined}>
              <rect x={-29} y={-19} width={58} height={38} fill="#1a2045" />
              <rect x={-26} y={-16} width={52} height={32} fill="#2c5cf0" />
              <rect x={-21} y={-11} width={42} height={22} fill="#1f43bf" />
              <rect x={-18} y={-8} width={16} height={16} fill="#ffb928" />
              <rect x={1} y={-8} width={17} height={16} fill="#ff6420" />
              <rect x={-9} y={-5} width={15} height={10} fill="#ffe48a" />
              <rect x={29} y={-4} width={6} height={8} fill="#1a2045" />
            </g>
          </g>
        </svg>
      )}
      {children}
    </div>
  );
}
