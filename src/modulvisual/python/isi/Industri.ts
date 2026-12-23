import type { Langkah, Skenario } from '../../Panggung';

export type Kotak = { x: number; y: number; w: number; h: number; skor?: number; st?: 'tp' | 'fp' | 'fn' | 'buang' | 'simpan' | 'aktif' | 'gt' };
export type S = {
  bentuk?: { a: [number, number]; b: [number, number]; cocok?: boolean; hasil?: [number, number] };
  iou?: boolean;
  kotak?: { daftar: Kotak[]; gt?: Kotak[]; judul?: string; sawit?: boolean };
  produksi?: { item: string[]; selesai: number };
  lomba?: { loop: number; vektor: number; profil?: { f: string; ms: number }[] };
  out: string[];
};


function skBentuk(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: 'Bug paling sering di kode data: **shape tidak cocok**. `X` (4, 3) dikali `W` (4, 2)?', s: { bentuk: { a: [4, 3], b: [4, 2] }, out: [] } },
    { baris: [3], kata: 'Perkalian matriks butuh kolom X = baris W. 3 ≠ 4 → error.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { bentuk: { a: [4, 3], b: [4, 2] }, out: ['ValueError: matmul: mismatch (n?,k),(k,m)', '  size 4 is different from 3'] } },
    { baris: [5], kata: 'Cetak `shape` di setiap langkah. Di sini W seharusnya (3, 2): bobot dibuat dengan urutan dimensi terbalik.', mood: 'mikir', s: { bentuk: { a: [4, 3], b: [3, 2], cocok: true }, out: ['X (4, 3)  W (3, 2)'] } },
    { baris: [6, 7], kata: 'Sekarang cocok: hasil (4, 2). Tambahkan `assert X.shape[1] == W.shape[0]` agar bug seperti ini gagal cepat dengan pesan jelas.', mood: 'bangga', efek: 'sukses', s: { bentuk: { a: [4, 3], b: [3, 2], cocok: true, hasil: [4, 2] }, out: ['X (4, 3)  W (3, 2)', '(4, 2)'] } },
  ];
  return { id: 'shape', nama: 'bug shape', kode: `X = np.ones((4, 3))
W = np.ones((4, 2))
X @ W  # ValueError

W = np.ones((3, 2))
assert X.shape[1] == W.shape[0], (X.shape, W.shape)
print((X @ W).shape)`, langkah: L };
}

function skIou(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2, 3, 4], kata: '**IoU** (Intersection over Union) = luas irisan ÷ luas gabungan dua kotak. **Geser kotak prediksi** dengan slider dan lihat angkanya berubah.', s: { iou: true, out: [] } },
    { baris: [5], kata: 'IoU 1 = tepat menempel; 0 = tidak bersentuhan. Dalam evaluasi deteksi, prediksi dihitung benar bila IoU ≥ 0.5 (ambang umum).', mood: 'mikir', s: { iou: true, out: ['iou(gt, pred) = 0.53'] } },
    { baris: [2, 3], kata: 'Perhatikan `max(0, ...)`: kalau kotak tidak beririsan, lebar irisan negatif harus dijadikan 0.', mood: 'jelas', siapa: 'cek', s: { iou: true, out: ['iou(gt, pred) = 0.53', 'tanpa max(0,…) → IoU negatif!'] } },
  ];
  return { id: 'iou', nama: 'IoU', kode: `def iou(a, b):
    lebar = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    tinggi = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    irisan = lebar * tinggi
    return irisan / (luas(a) + luas(b) - irisan)`, langkah: L };
}

function skNms(): Skenario<S> {
  const kot = (st: (Kotak['st'])[]): Kotak[] => [
    { x: 70, y: 110, w: 120, h: 118, skor: 0.92, st: st[0] }, { x: 82, y: 122, w: 118, h: 112, skor: 0.81, st: st[1] }, { x: 60, y: 100, w: 130, h: 126, skor: 0.66, st: st[2] },
    { x: 272, y: 102, w: 116, h: 116, skor: 0.88, st: st[3] }, { x: 286, y: 112, w: 112, h: 110, skor: 0.52, st: st[4] }, { x: 172, y: 252, w: 118, h: 118, skor: 0.79, st: st[5] },
  ];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Detektor mengeluarkan **banyak kotak** untuk objek yang sama. NMS memilih satu terbaik per objek.', s: { kotak: { daftar: kot([]), sawit: true }, out: ['6 kotak'] } },
    { baris: [1, 3], kata: 'Urutkan menurut skor. Ambil yang tertinggi (0.92) → **simpan**.', efek: 'percik', s: { kotak: { daftar: kot(['aktif']), sawit: true }, out: ['6 kotak'] } },
    { baris: [4], kata: 'Buang semua kotak yang IoU-nya dengan kotak itu > 0.5 (0.81 dan 0.66): mereka menunjuk pohon yang sama.', mood: 'kaget', s: { kotak: { daftar: kot(['simpan', 'buang', 'buang']), sawit: true }, out: ['6 kotak', 'buang 2'] } },
    { baris: [3, 4], kata: 'Ulangi dengan sisa: 0.88 disimpan, 0.52 dibuang. 0.79 tidak bertumpuk dengan siapa pun → disimpan.', efek: 'percik', s: { kotak: { daftar: kot(['simpan', 'buang', 'buang', 'simpan', 'buang', 'simpan']), sawit: true }, out: ['6 kotak', 'buang 2', 'buang 1', 'sisa 3 kotak ✓'] } },
    { baris: [2], kata: 'NMS *class-aware* menjalankan ini **per kelas**, agar kotak kelas berbeda yang bertumpuk tidak saling membuang.', mood: 'bangga', siapa: 'cek', vonis: 'ok', s: { kotak: { daftar: kot(['simpan', 'buang', 'buang', 'simpan', 'buang', 'simpan']), sawit: true }, out: ['6 kotak', 'buang 2', 'buang 1', 'sisa 3 kotak ✓'] } },
  ];
  return { id: 'nms', nama: 'NMS', kode: `urut = np.argsort(-skor)
simpan = []
while len(urut):
    i = urut[0]; simpan.append(i)
    urut = urut[1:][[iou(kotak[i], kotak[j]) <= 0.5 for j in urut[1:]]]`, langkah: L };
}

function skProduksi(): Skenario<S> {
  const item = ['type hint & docstring', 'logging, bukan print', 'config terpisah (YAML/env)', 'tangani error dengan jelas', 'unit test (pytest)', 'CLI argparse + README'];
  const L: Langkah<S>[] = [{ baris: [1], kata: 'Kode notebook jalan di laptopmu; kode **produksi** harus jalan di mesin orang lain, berbulan-bulan, tanpa kamu.', s: { produksi: { item, selesai: 0 }, out: [] } }];
  ['**Type hint** dan docstring: kontrak function jelas untuk pembaca dan alat cek.', '`logging` dengan level (INFO, WARNING) bisa diatur dan disimpan, `print` tidak.', 'Path, ambang, dan nama model tidak ditulis mati di kode.', 'Error ditangkap di tempat yang tepat dengan pesan yang bisa ditindaklanjuti.', '**Test** otomatis mengunci perilaku: refactor jadi berani.', 'Antarmuka baris perintah + README: orang lain bisa menjalankannya. Proyek akhir siap diserahkan!'].forEach((t, k) => L.push({ baris: [[1, 2], [3, 4], [5], [6, 7, 8, 9], [11, 12], [14, 15]][k], kata: t, efek: k === 5 ? 'sukses' : 'percik', mood: k === 5 ? 'bangga' : undefined, s: { produksi: { item, selesai: k + 1 }, out: k === 4 ? ['==== 12 passed in 0.4s ===='] : k === 5 ? ['==== 12 passed in 0.4s ====', '$ python deteksi.py --input foto/'] : [] } }));
  return { id: 'produksi', nama: 'kode siap produksi', kode: `def hitung_pohon(path: Path, ambang: float = 0.5) -> int:
    """Hitung pohon sawit pada satu citra."""
    log = logging.getLogger(__name__)
    log.info("memproses %s", path)
    cfg = muat_config("config.yaml")
    try:
        citra = baca_citra(path)
    except FileNotFoundError:
        log.error("citra tidak ditemukan: %s", path); raise
    ...
def test_hitung_kosong():
    assert hitung_pohon(CITRA_KOSONG) == 0

if __name__ == "__main__":
    main(argparse.ArgumentParser().parse_args())`, langkah: L };
}

function skEvaluasi(): Skenario<S> {
  const gt: Kotak[] = [{ x: 72, y: 112, w: 116, h: 116 }, { x: 272, y: 102, w: 116, h: 116 }, { x: 172, y: 252, w: 118, h: 118 }];
  const pred = (st: (Kotak['st'])[]): Kotak[] => [{ x: 80, y: 118, w: 112, h: 112, skor: 0.9, st: st[0] }, { x: 410, y: 280, w: 90, h: 80, skor: 0.7, st: st[1] }, { x: 268, y: 98, w: 124, h: 120, skor: 0.85, st: st[2] }];
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Kotak hijau putus-putus = **ground truth** (jawaban), biru = prediksi model setelah NMS.', s: { kotak: { daftar: pred([]), gt, sawit: true }, out: [] } },
    { baris: [2, 3], kata: 'Cocokkan prediksi (urut skor) ke ground truth yang IoU ≥ 0.5 dan **belum dipakai**: dua prediksi menjadi **TP**.', efek: 'percik', s: { kotak: { daftar: pred(['tp', undefined, 'tp']), gt, sawit: true }, out: ['TP 2'] } },
    { baris: [4], kata: 'Prediksi tanpa pasangan = **FP** (alarm palsu, misal semak dikira sawit).', mood: 'kaget', s: { kotak: { daftar: pred(['tp', 'fp', 'tp']), gt, sawit: true }, out: ['TP 2', 'FP 1'] } },
    { baris: [5], kata: 'Ground truth yang tak terdeteksi = **FN**. Precision = 2/3, recall = 2/3. mAP merangkum precision-recall di berbagai ambang skor.', mood: 'bangga', efek: 'sukses', s: { kotak: { daftar: pred(['tp', 'fp', 'tp']), gt: gt.map((g, k) => (k === 2 ? { ...g, st: 'fn' as const } : g)), sawit: true }, out: ['TP 2', 'FP 1', 'FN 1', 'P 0.67  R 0.67'] } },
  ];
  return { id: 'evaluasi', nama: 'evaluasi deteksi', kode: `dipakai = set()
for p in sorted(pred, key=lambda p: -p.skor):
    cocok = max(gt, key=lambda g: iou(p, g))
    if iou(p, cocok) >= 0.5 and id(cocok) not in dipakai: tp += 1; dipakai.add(id(cocok))
    else: fp += 1
fn = len(gt) - tp`, langkah: L };
}

function skEfisiensi(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2, 3], kata: 'Menghitung IoU 1000 × 1000 pasangan kotak dengan dua loop Python: kura-kura.', s: { lomba: { loop: 0, vektor: 0 }, out: [] } },
    { baris: [1, 2, 3, 5], kata: 'Versi NumPy memakai broadcasting `(N, 1, 4)` vs `(1, M, 4)`: satu ekspresi untuk semua pasangan.', efek: 'percik', s: { lomba: { loop: 1, vektor: 1 }, out: ['loop   2.84 s', 'vektor 0.031 s  (92×)'] } },
    { baris: [7], kata: 'Jangan menebak bagian yang lambat: **ukur** dengan profiler. Optimalkan function teratas dulu.', mood: 'mikir', siapa: 'cek', s: { lomba: { loop: 1, vektor: 1, profil: [{ f: 'muat_citra', ms: 820 }, { f: 'nms', ms: 140 }, { f: 'gambar_kotak', ms: 35 }] }, out: ['loop   2.84 s', 'vektor 0.031 s  (92×)'] } },
  ];
  return { id: 'efisiensi', nama: 'efisiensi', kode: `for i in range(N):
    for j in range(M):
        hasil[i, j] = iou(a[i], b[j])

hasil = iou_vektor(a[:, None, :], b[None, :, :])

python -m cProfile -s cumtime deteksi.py`, langkah: L };
}

export const DAFTAR = [skBentuk(), skIou(), skNms(), skProduksi(), skEvaluasi(), skEfisiensi()];
