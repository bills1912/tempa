/** Adegan 3D halaman depan di thread terpisah, supaya membangunnya tidak membekukan layar. */
import { pasangBengkel, type Bengkel } from './bengkel';
import { opsiAdegan, type Pesan } from './opsi';

let b: Bengkel | null = null;
onmessage = ({ data }: MessageEvent<Pesan>) => {
  if (data.t === 'mulai') b = pasangBengkel(data.kanvas, { ...opsiAdegan(data.kecil), dpr: data.dpr, ukuran: data.ukuran, siap: () => postMessage(true), lambat: () => postMessage(false) });
  else if (data.t === 'jalan') b?.jalan(data.v);
  else if (data.t === 'ubah') b?.ubah(data.l, data.h);
  else if (data.t === 'tunjuk') b?.tunjuk(data.x, data.y);
  else b?.pukul();
};
