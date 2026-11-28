/** Pintu masuk adegan 3D (dimuat lazy agar three.js tidak membebani halaman lain). */
import type { Adegan as JenisAdegan } from '../../shared/kurikulum/index.ts';
import type { HasilJalan } from '../lib/runner';
import Bengkel from './Bengkel';
import Lineup from './Lineup';

export default function Adegan({ jenis, kode, hasil, lulus, denyut, idMisi }: { jenis: JenisAdegan; kode: string; hasil: HasilJalan | null; lulus: boolean; denyut: number; idMisi: string }) {
  if (jenis === 'detektif-lineup') return <Lineup kode={kode} hasil={hasil} lulus={lulus} denyut={denyut} final={idMisi === 'dd-5-dalang'} />;
  const mode = jenis.replace('bengkel-', '') as 'diagnosa' | 'busi' | 'pengapian' | 'ecu';
  return <Bengkel mode={mode} kode={kode} lulus={lulus} denyut={denyut} />;
}
