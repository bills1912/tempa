/**
 * Mesin partikel perayaan.
 * - percikan(): percikan bara khas tempa (fisika gravitasi + jejak cahaya), digambar di canvas sendiri.
 * - konfeti() / kembangApi(): memakai canvas-confetti pada canvas khusus (tidak menyentuh DOM lain).
 * Semua fungsi mengembalikan fungsi `henti()` untuk membersihkan.
 */
import confetti from 'canvas-confetti';
import type { Efek } from './konfigurasi';

type Opsi = { canvas: HTMLCanvasElement; warna: string[]; jumlah: number; asal?: { x: number; y: number } };

function siapkan(canvas: HTMLCanvasElement) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

export function percikan({ canvas, warna, jumlah, asal }: Opsi) {
  const { ctx, w, h } = siapkan(canvas);
  const o = asal ?? { x: w / 2, y: h * 0.45 };
  type P = { x: number; y: number; vx: number; vy: number; umur: number; maks: number; warna: string; tebal: number; px: number; py: number };
  const ps: P[] = [];
  const pancar = (n: number, kuat: number) => {
    for (let i = 0; i < n; i++) {
      const sudut = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.25;
      const v = (4 + Math.random() * 9) * kuat;
      ps.push({ x: o.x, y: o.y, px: o.x, py: o.y, vx: Math.cos(sudut) * v, vy: Math.sin(sudut) * v, umur: 0, maks: 45 + Math.random() * 55, warna: warna[i % warna.length]!, tebal: 1 + Math.random() * 2.2 });
    }
  };
  pancar(jumlah, 1);
  let ledakan2 = false;
  let raf = 0;
  const loop = () => {
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const p of ps) {
      p.px = p.x; p.py = p.y;
      p.vy += 0.28; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx; p.y += p.vy; p.umur++;
      const sisa = 1 - p.umur / p.maks;
      if (sisa <= 0) continue;
      ctx.strokeStyle = p.warna;
      ctx.globalAlpha = Math.max(0, sisa);
      ctx.lineWidth = p.tebal;
      ctx.beginPath(); ctx.moveTo(p.px - p.vx * 1.6, p.py - p.vy * 1.6); ctx.lineTo(p.x, p.y); ctx.stroke();
      if (p.y > h - 4 && p.vy > 0) { p.vy *= -0.35; p.vx *= 0.6; }
    }
    ctx.globalAlpha = 1;
    if (!ledakan2 && ps[0] && ps[0].umur > 22) { ledakan2 = true; pancar(Math.round(jumlah * 0.45), 0.75); }
    for (let i = ps.length - 1; i >= 0; i--) if (ps[i]!.umur >= ps[i]!.maks) ps.splice(i, 1);
    if (ps.length) raf = requestAnimationFrame(loop);
    else ctx.clearRect(0, 0, w, h);
  };
  raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); ctx.clearRect(0, 0, w, h); };
}

export function konfeti({ canvas, warna, jumlah }: Opsi) {
  const tembak = confetti.create(canvas, { resize: true, useWorker: false });
  const dasar = { colors: warna, ticks: 260, gravity: 0.9, scalar: 1.05 };
  tembak({ ...dasar, particleCount: Math.round(jumlah * 0.5), angle: 60, spread: 70, origin: { x: 0, y: 0.75 }, startVelocity: 55 });
  tembak({ ...dasar, particleCount: Math.round(jumlah * 0.5), angle: 120, spread: 70, origin: { x: 1, y: 0.75 }, startVelocity: 55 });
  const t = setTimeout(() => tembak({ ...dasar, particleCount: Math.round(jumlah * 0.4), spread: 120, origin: { x: 0.5, y: 0.35 }, startVelocity: 35 }), 380);
  return () => { clearTimeout(t); tembak.reset(); };
}

export function kembangApi({ canvas, warna, jumlah }: Opsi) {
  const tembak = confetti.create(canvas, { resize: true, useWorker: false });
  const ts: number[] = [];
  for (let i = 0; i < 5; i++) {
    ts.push(window.setTimeout(() => tembak({
      particleCount: jumlah, spread: 360, startVelocity: 26, ticks: 90, gravity: 0.6, scalar: 0.9, shapes: ['circle'],
      colors: warna, origin: { x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.35 },
    }), i * 330));
  }
  return () => { ts.forEach(clearTimeout); tembak.reset(); };
}

export function luncurkan(efek: Efek, opsi: Opsi): () => void {
  if (efek === 'percikan') return percikan(opsi);
  if (efek === 'konfeti') return konfeti(opsi);
  if (efek === 'kembang-api') return kembangApi(opsi);
  return () => {};
}
