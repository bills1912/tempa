/** Pembantu pembuat tantangan Mode Cerita. */
import type { Cerita, Kesulitan, Tantangan, Tier } from './tipe.ts';

type MasukanKisah = Omit<Tantangan, 'tier' | 'mode' | 'forbid' | 'pkgs' | 'kesulitan' | 'cerita'> & {
  kesulitan: Kesulitan; cerita: Cerita; forbid?: string[]; pkgs?: string[];
};

export function kisah(m: MasukanKisah): Tantangan {
  return { forbid: [], pkgs: [], ...m, tier: m.kesulitan as Tier, mode: 'cerita' };
}
