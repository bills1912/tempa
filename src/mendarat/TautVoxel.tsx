import { useState, type CSSProperties } from 'react';

const WARNA = ['#ffb928', '#ff6420', '#6f97ff', '#16ab8f'];

export function TautVoxel({ ke, teks }: { ke: string; teks: string }) {
  const [ledakan, setLedakan] = useState(0);
  return (
    <a className="voxel" href={ke} target="_blank" rel="noopener noreferrer" aria-label={teks}
      onPointerDown={() => setLedakan((n) => n + 1)} onKeyDown={(e) => { if (e.key === 'Enter') setLedakan((n) => n + 1); }}>
      {[...teks].map((h, i) => h === ' ' ? <span key={i} aria-hidden className="voxel-jeda" /> : <span key={i} aria-hidden className="voxel-huruf" style={{ '--i': i, '--w': WARNA[i % 4] } as CSSProperties}>{h}</span>)}
      {ledakan > 0 && (
        <span key={`l${ledakan}`} aria-hidden className="voxel-ledak">
          {Array.from({ length: 18 }, (_, i) => {
            const sudut = Math.PI * (1.08 + (i / 17) * 0.84), jauh = 34 + ((i * 37) % 30);
            return <i key={i} style={{ '--x': `${Math.round(Math.cos(sudut) * jauh * 1.7)}px`, '--y': `${Math.round(Math.sin(sudut) * jauh)}px`, '--u': `${5 + (i % 3) * 2}px`, '--w': WARNA[i % 4], left: `${8 + (i / 17) * 84}%` } as CSSProperties} />;
          })}
        </span>
      )}
    </a>
  );
}
