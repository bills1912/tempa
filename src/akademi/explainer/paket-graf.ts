/** Mengubah pohon modul paket unggahan menjadi graf yang bisa di-drill-down oleh ArsitekturModel. */
import type { Graf, Simpul, Sisi } from './arsitektur-data';
import { bentukTeks, type ModulPaket, type Paket } from './paket';

const PENJELASAN: Record<string, string> = {
  Conv: 'Conv2d + BatchNorm + SiLU (blok dasar YOLO).',
  Conv2d: 'Konvolusi 2D: jendela kernel bergeser di atas peta fitur.',
  BatchNorm2d: 'Normalisasi per kanal dengan statistik batch (digabung ke Conv saat inferensi).',
  SiLU: 'Aktivasi x·σ(x).', GELU: 'Aktivasi halus Gaussian.', ReLU: 'Aktivasi max(0, x).', Identity: 'Lewat apa adanya.',
  C3k2: 'Blok CSP: separuh kanal lolos, separuh melewati rantai C3k/Bottleneck, lalu digabung.',
  C3k: 'CSP dengan beberapa Bottleneck 3×3.', Bottleneck: 'Dua Conv 3×3 dengan residual.',
  SPPF: 'Max-pool 5×5 berulang lalu digabung: memperluas receptive field.',
  C2PSA: 'Cabang attention global (PSABlock) di level P5.', PSABlock: 'Attention + FFN dengan residual.', Attention: 'Self-attention multi-head atas semua sel peta fitur.',
  Upsample: 'Perbesar 2× (nearest).', Concat: 'Gabung tensor di dimensi kanal.', Detect: 'Head deteksi multi-skala (kotak + skor).', DWConv: 'Depthwise conv: satu kernel per kanal.',
  MaxPool2d: 'Ambil nilai maksimum di jendela.', ModuleList: 'Wadah daftar modul.', Sequential: 'Modul dijalankan berurutan.', DetectionModel: 'Model deteksi Ultralytics.',
  LWDETR: 'Model RF-DETR: backbone + transformer + heads.', Joiner: 'Backbone + position encoding.', MultiScaleProjector: 'Gabung tap backbone menjadi peta P4 256 kanal.',
  Transformer: 'Two-stage query selection + decoder.', TransformerDecoder: 'Tumpukan layer decoder.', TransformerDecoderLayer: 'Self-attn antar-query, deformable cross-attn, FFN.',
  MSDeformAttn: 'Deformable attention: tiap query mengambil sedikit titik sampel di sekitar reference.', MultiheadAttention: 'Attention multi-head standar.',
  Linear: 'Proyeksi linear (matriks bobot + bias).', LayerNorm: 'Normalisasi per token.', MLP: 'Beberapa Linear + ReLU.', Embedding: 'Tabel vektor yang dipelajari.',
  PositionEmbeddingSine: 'Position encoding sinus 2D.', C2f: 'Blok CSP dengan banyak cabang Bottleneck.',
};

const W = 150, H = 64, GX = 40, GY = 54;

export function grafDariPaket(p: Paket): { graf: Record<string, Graf>; akar: string } {
  const per = new Map(p.arsitektur.map((m) => [m.nama, m]));
  const akarM = per.get('') ?? p.arsitektur[0];
  const graf: Record<string, Graf> = {};
  const idGraf = (n: string) => (n === '' ? 'akar' : n);
  const bangun = (induk: ModulPaket) => {
    let anak = induk.anak.map((n) => per.get(n)).filter((m): m is ModulPaket => !!m);
    const yolo = anak.length > 0 && anak.some((a) => a.dari !== undefined);
    if (!yolo) anak = [...anak].sort((a, b) => (a.urut ?? 1e9) - (b.urut ?? 1e9));
    const dipotong = anak.length > 48;
    anak = anak.slice(0, 48);
    const kolom = Math.min(yolo ? 8 : 6, Math.max(1, anak.length));
    const baris = Math.ceil(anak.length / kolom);
    const simpul: Simpul[] = anak.map((m, i) => {
      const r = Math.floor(i / kolom), c0 = i % kolom, c = r % 2 ? kolom - 1 - c0 : c0;
      const pendek = m.nama.split('.').pop() ?? m.nama;
      const punyaAnak = m.anak.length > 0;
      return {
        id: m.nama, label: pendek.length > 18 ? pendek.slice(0, 17) + '…' : pendek, sub: m.kelas, x: 20 + c * (W + GX), y: 40 + r * (H + GY), w: W, h: H,
        jenis: m.urut === null ? 'param' : m.param === 0 ? 'op' : 'modul', path: m.nama, kelas: m.kelas, param: m.param,
        masuk: bentukTeks(m.masuk) || undefined, keluar: bentukTeks(m.keluar) || undefined, rinci: punyaAnak ? idGraf(m.nama) : undefined,
        teks: `${PENJELASAN[m.kelas] ?? 'Modul ' + m.kelas + '.'}${m.urut === null ? ' Modul ini tidak dipanggil lewat forward saat inferensi: bobotnya dipakai langsung (mis. query_feat.weight), hanya aktif saat training, atau milik grup query lain.' : ''}${punyaAnak ? ` Berisi ${m.anak.length} submodul.` : ''}`,
      };
    });
    const sisi: Sisi[] = [];
    if (yolo) {
      anak.forEach((m, i) => {
        const dari = m.dari === undefined ? [-1] : Array.isArray(m.dari) ? m.dari : [m.dari];
        for (const d of dari) { const j = d === -1 ? i - 1 : d; if (j >= 0 && j < anak.length && j !== i) sisi.push([anak[j].nama, m.nama, d === -1 ? undefined : `dari ${d}`]); }
      });
    } else {
      const jalan = anak.filter((m) => m.urut !== null);
      for (let i = 1; i < jalan.length; i++) sisi.push([jalan[i - 1].nama, jalan[i].nama]);
    }
    const id = idGraf(induk.nama);
    graf[id] = {
      id, judul: induk.nama === '' ? p.model.nama : (induk.nama.split('.').pop() ?? induk.nama), lebar: Math.max(900, 40 + kolom * (W + GX)), tinggi: 60 + baris * (H + GY),
      sub: `${induk.nama || 'model'} · ${induk.kelas} · ${induk.param.toLocaleString('id-ID')} parameter${yolo ? ' · panah = aliran data asli (m.f)' : ' · panah = urutan eksekusi'}${dipotong ? ` · 48 dari ${induk.anak.length} submodul ditampilkan` : ''}`,
      simpul, sisi, urutan: anak.filter((m) => m.urut !== null).map((m) => m.nama),
    };
    for (const m of anak) if (m.anak.length) bangun(m);
  };
  if (akarM) bangun(akarM);
  return { graf, akar: akarM ? idGraf(akarM.nama) : 'akar' };
}
