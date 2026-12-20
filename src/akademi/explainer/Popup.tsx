/** Popup melayang (portal, position fixed) yang selalu muat di layar: tidak terpotong oleh wadah yang bisa digulir. */
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { cx } from '../../components/ui';

export function PopupMelayang({ jangkar, interaktif = false, lebar = 340, children, className }: { jangkar: HTMLElement | null; interaktif?: boolean; lebar?: number; children: ReactNode; className?: string }) {
  const kotak = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number; maks: number } | null>(null);
  useLayoutEffect(() => {
    if (!jangkar) return;
    const hitung = () => {
      const r = jangkar.getBoundingClientRect();
      const vw = window.innerWidth, vh = window.innerHeight, jarak = 12;
      const w = Math.min(lebar, vw - 16);
      let x = r.right + jarak;
      if (x + w > vw - 8) x = r.left - jarak - w;
      if (x < 8) x = Math.max(8, Math.min(vw - w - 8, r.left + r.width / 2 - w / 2));
      const maks = vh - 16;
      const h = Math.min(kotak.current?.scrollHeight ?? 300, maks);
      const y = Math.max(8, Math.min(vh - h - 8, r.top - 20));
      setPos({ x, y, maks });
    };
    hitung();
    const id = requestAnimationFrame(hitung);
    window.addEventListener('scroll', hitung, true);
    window.addEventListener('resize', hitung);
    return () => { cancelAnimationFrame(id); window.removeEventListener('scroll', hitung, true); window.removeEventListener('resize', hitung); };
  }, [jangkar, lebar]);
  if (!jangkar) return null;
  return createPortal(
    <motion.div ref={kotak} initial={{ opacity: 0, y: 6 }} animate={{ opacity: pos ? 1 : 0, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
      className={cx('fixed z-[60] overflow-y-auto rounded-2xl bg-permukaan p-3.5 text-left shadow-melayang ring-1 ring-stone-200', !interaktif && 'pointer-events-none', className)}
      style={{ left: pos?.x ?? -9999, top: pos?.y ?? 0, width: Math.min(lebar, typeof window === 'undefined' ? lebar : window.innerWidth - 16), maxHeight: pos?.maks }}>
      {children}
    </motion.div>,
    document.body,
  );
}
