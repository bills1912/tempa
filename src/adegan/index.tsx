/** Pintu masuk adegan 3D (dimuat lazy agar three.js tidak membebani halaman lain). */
import { useMemo } from 'react';
import type { Adegan as JenisAdegan } from '../../shared/kurikulum/index.ts';
import type { HasilJalan } from '../lib/runner';
import Bengkel from './Bengkel';
import Lineup from './Lineup';
import Gudang from './Gudang';
import Kedai from './Kedai';
import Satelit from './Satelit';
import Pelabuhan from './Pelabuhan';
import Benteng from './Benteng';
import PapanDetektif from './PapanDetektif';
import { ADEGAN_MISI, bacaTahap } from './misi';

export default function Adegan({ jenis, kode, hasil, lulus, denyut, idMisi, lang }: { jenis?: JenisAdegan; kode: string; hasil: HasilJalan | null; lulus: boolean; denyut: number; idMisi: string; lang: string }) {
  const konfig = ADEGAN_MISI[idMisi];
  const tahap = useMemo(() => (konfig ? bacaTahap(konfig, kode, lang) : []), [konfig, kode, lang]);
  if (jenis === 'detektif-lineup') return <Lineup kode={kode} hasil={hasil} lulus={lulus} denyut={denyut} final={idMisi === 'dd-5-dalang'} />;
  if (jenis?.startsWith('bengkel-')) return <Bengkel mode={jenis.replace('bengkel-', '') as 'diagnosa' | 'busi' | 'pengapian' | 'ecu'} kode={kode} lulus={lulus} denyut={denyut} />;
  if (!konfig) return null;
  const p = { mode: konfig.mode, tahap, lulus, denyut };
  switch (konfig.diorama) {
    case 'gudang': return <Gudang {...p} hasil={hasil} />;
    case 'kedai': return <Kedai {...p} />;
    case 'satelit': return <Satelit {...p} />;
    case 'pelabuhan': return <Pelabuhan {...p} />;
    case 'benteng': return <Benteng {...p} />;
    case 'papan-detektif': return <PapanDetektif {...p} hasil={hasil} />;
  }
}
