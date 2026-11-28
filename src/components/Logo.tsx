/** Logo Tempa (landasan + percikan) yang mengikuti warna aksen tema aktif. */
import { useId } from 'react';
import { motion, type SVGMotionProps } from 'motion/react';

export function Logo({ className, ...rest }: { className?: string } & Omit<SVGMotionProps<SVGSVGElement>, 'viewBox'>) {
  const id = useId().replace(/:/g, '');
  return (
    <motion.svg viewBox="0 0 64 64" className={className} role="img" aria-label="Tempa" {...rest}>
      <defs>
        <linearGradient id={`lg${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--a-400)' }} />
          <stop offset="1" style={{ stopColor: 'var(--a-700)' }} />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#lg${id})`} />
      <path d="M12 24h28l9-6v9l-9 4v4c0 4-4 7-8 7h-2l4 9H18l4-9h-3c-4 0-7-3-7-7z" style={{ fill: 'var(--a-950)' }} />
      <path d="M33 8l3 7-3 2-3-2z" fill="#ffffff" opacity="0.95" />
      <circle cx="46" cy="14" r="2" fill="#ffffff" opacity="0.85" />
      <circle cx="51" cy="20" r="1.4" fill="#ffffff" opacity="0.7" />
    </motion.svg>
  );
}
