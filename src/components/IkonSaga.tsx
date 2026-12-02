/**
 * Identitas visual saga Mode Cerita.
 * - Ikon: ilustrasi kaca futuristik buatan Canva (public/img/saga/<id>.webp, latar transparan).
 * - Latar: SELALU memakai palet aksen tema aktif (var(--a-*)), dengan pola berbeda per saga
 *   supaya tetap mudah dibedakan tanpa keluar dari tema.
 */
import type { CSSProperties } from 'react';
import { motion } from 'motion/react';
import { cx } from './ui';

const POLA: Record<string, string> = {
  // titik grid (gudang), garis diagonal (kedai), orbit (satelit), gelombang (pelabuhan), kisi (detektif), heksagon-ish (benteng)
  gudang: 'radial-gradient(circle at 1px 1px, rgb(255 255 255 / 0.18) 1px, transparent 1.6px) 0 0 / 14px 14px',
  kedai: 'repeating-linear-gradient(135deg, rgb(255 255 255 / 0.08) 0 2px, transparent 2px 12px)',
  satelit: 'repeating-radial-gradient(circle at 92% 8%, transparent 0 22px, rgb(255 255 255 / 0.10) 22px 23px)',
  pelabuhan: 'repeating-radial-gradient(ellipse at 50% 140%, transparent 0 14px, rgb(255 255 255 / 0.09) 14px 15px)',
  detektif: 'linear-gradient(rgb(255 255 255 / 0.07) 1px, transparent 1px) 0 0 / 18px 18px, linear-gradient(90deg, rgb(255 255 255 / 0.07) 1px, transparent 1px) 0 0 / 18px 18px',
  graf: 'radial-gradient(circle at 20% 30%, rgb(255 255 255 / 0.12) 2px, transparent 3px) 0 0 / 34px 34px, radial-gradient(circle at 70% 70%, rgb(255 255 255 / 0.09) 2px, transparent 3px) 0 0 / 34px 34px',
  benteng: 'conic-gradient(from 30deg at 50% 50%, rgb(255 255 255 / 0.07) 0 60deg, transparent 60deg 120deg) 0 0 / 22px 22px',
};
const ARAH: Record<string, string> = { gudang: '135deg', kedai: '160deg', satelit: '120deg', pelabuhan: '180deg', detektif: '145deg', benteng: '110deg', graf: '150deg' };

/** Latar kartu saga mengikuti tema aktif. */
export function latarSaga(id: string): CSSProperties {
  return {
    background: [
      POLA[id] ?? '',
      'radial-gradient(120% 90% at 100% 0%, color-mix(in oklab, var(--a-300) 55%, transparent) 0%, transparent 60%)',
      `linear-gradient(${ARAH[id] ?? '135deg'}, var(--a-500), var(--a-800))`,
    ].filter(Boolean).join(', '),
  };
}

export function IkonSaga({ id, className, mengambang }: { id: string; className?: string; mengambang?: boolean }) {
  const img = <img src={`/img/saga/${id}.webp`} alt="" draggable={false} className="size-full object-contain drop-shadow-[0_6px_14px_rgb(0_0_0/0.25)]" />;
  if (!mengambang) return <span className={cx('block', className)}>{img}</span>;
  return (
    <motion.span className={cx('block', className)} animate={{ y: [0, -5, 0], rotate: [0, 2, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
      {img}
    </motion.span>
  );
}
