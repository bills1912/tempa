/** Efek suara sintetis (Web Audio, tanpa file): denting landasan & arpeggio kemenangan. */
let ctx: AudioContext | null = null;
const audio = () => (ctx ??= new AudioContext());

function nada(frek: number, mulai: number, durasi: number, volume: number, jenis: OscillatorType = 'sine') {
  const a = audio();
  const o = a.createOscillator(), g = a.createGain();
  o.type = jenis; o.frequency.value = frek;
  g.gain.setValueAtTime(0.0001, a.currentTime + mulai);
  g.gain.exponentialRampToValueAtTime(volume, a.currentTime + mulai + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + mulai + durasi);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + mulai); o.stop(a.currentTime + mulai + durasi + 0.05);
}

export function denting(kuat = 1) {
  try {
    // denting logam: beberapa parsial non-harmonik yang meluruh cepat
    [1, 2.76, 5.4, 8.93].forEach((k, i) => nada(523 * k, 0, 0.9 / (i + 1), 0.16 * kuat / (i + 1), i ? 'sine' : 'triangle'));
  } catch { /* audio diblokir */ }
}
export function kemenangan(kuat = 1) {
  try { [523, 659, 784, 1047].forEach((f, i) => nada(f, 0.12 + i * 0.09, 0.35, 0.12 * kuat, 'triangle')); } catch { /* */ }
}
