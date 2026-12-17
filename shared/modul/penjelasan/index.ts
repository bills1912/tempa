import type { Penjelasan } from './bantu.ts';
import { PENJELASAN_1 } from './level-1.ts';
import { PENJELASAN_2 } from './level-2.ts';
import { PENJELASAN_3 } from './level-3.ts';
import { PENJELASAN_4 } from './level-4.ts';
import { PENJELASAN_5 } from './level-5.ts';

export const PENJELASAN: Record<string, Penjelasan> = {
  ...PENJELASAN_1,
  ...PENJELASAN_2,
  ...PENJELASAN_3,
  ...PENJELASAN_4,
  ...PENJELASAN_5,
};
