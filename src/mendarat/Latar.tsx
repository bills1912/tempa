import { useEffect, type RefObject } from 'react';

const G = '/img/mendarat/';
export type Alam = 'padang' | 'hutan' | 'pelabuhan' | 'karat' | 'gunung';

export const Lapis = ({ nama, kelas, geser }: { nama: string; kelas: string; geser?: string }) => (
  <img className={kelas} src={`${G}${nama}.webp`} srcSet={`${G}${nama}-kecil.webp 1000w, ${G}${nama}.webp 2000w`} sizes="(max-width: 767px) 900px, max(100vw, 1500px)" alt="" loading="lazy" decoding="async" {...(geser ? { 'data-geser': geser } : {})} />
);

export function Latar({ alam, pulau = [], awan = true }: { alam: Alam; pulau?: { n: 1 | 2 | 3; sisi: 'kiri' | 'kanan'; atas: string; lebar?: number }[]; awan?: boolean }) {
  return (
    <div className={`latar latar-${alam}`} aria-hidden>
      {awan && [['5%', '90%', 190, 0.1], ['27%', '1%', 150, 0.18], ['49%', '89%', 210, 0.14]].map(([t, l, w, k], i) => (
        <span key={i} className="awan" data-laju={k} style={{ top: t, left: l, width: w } as React.CSSProperties}><img src={`${G}awan.webp`} alt="" loading="lazy" /></span>
      ))}
      {pulau.map((p, i) => (
        <span key={i} className={`pulau pulau-${p.sisi}`} data-laju={0.16 + i * 0.08} style={{ top: p.atas, width: p.lebar ?? 210 }}><img src={`${G}pulau-${p.n}.webp`} alt="" loading="lazy" /></span>
      ))}
      <div className="alam">
        <Lapis nama={`${alam}-jauh`} kelas="alam-jauh" geser="0.2" />
        <Lapis nama={alam} kelas="alam-dekat" />
      </div>
    </div>
  );
}

export function useParalaks(akar: RefObject<HTMLElement | null>, hidup: boolean) {
  useEffect(() => {
    const el = akar.current;
    if (!el) return;
    const melayang = [...el.querySelectorAll<HTMLElement>('[data-laju]')];
    const berlapis = [...el.querySelectorAll<HTMLElement>('[data-geser]')];
    if (!hidup) { [...melayang, ...berlapis].forEach((e) => { e.style.transform = ''; }); return; }
    let raf = 0;
    const atur = () => {
      raf = 0;
      const H = innerHeight;
      const kotak = new Map<Element, DOMRect>();
      const ukur = (e: Element) => { let r = kotak.get(e); if (!r) { r = e.getBoundingClientRect(); kotak.set(e, r); } return r; };
      const ubah: [HTMLElement, string][] = [];
      for (const e of melayang) {
        const r = ukur(e.parentElement!);
        if (r.bottom < -200 || r.top > H + 200) continue;
        const y = r.top + e.offsetTop - H / 2;
        ubah.push([e, `translate3d(0, ${(y * Number(e.dataset.laju)).toFixed(1)}px, 0)`]);
      }
      for (const e of berlapis) {
        const r = ukur(e.parentElement!);
        if (r.bottom < 0 || r.top > H) continue;
        ubah.push([e, `translate3d(0, ${(Math.min(420, Math.max(0, r.bottom - H)) * Number(e.dataset.geser)).toFixed(1)}px, 0)`]);
      }
      ubah.forEach(([e, t]) => { e.style.transform = t; });
    };
    const minta = () => { raf ||= requestAnimationFrame(atur); };
    atur();
    addEventListener('scroll', minta, { passive: true });
    addEventListener('resize', minta);
    return () => { removeEventListener('scroll', minta); removeEventListener('resize', minta); cancelAnimationFrame(raf); };
  }, [hidup, akar]);
}
