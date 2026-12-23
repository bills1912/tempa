import type { Langkah, Skenario } from '../../Panggung';

export type S = {
  gd?: { w: number; jejak: number[]; lr: number };
  sig?: { z?: number; stabil?: boolean; meledak?: boolean };
  mlp?: { arah: 'diam' | 'maju' | 'mundur'; loss?: string };
  konv?: { pos: number; peta: (number | null)[]; pool?: boolean };
  opt?: { langkah: number; jadwal?: boolean };
  km?: { tahap: number; pusat: [number, number][] };
  out: string[];
};

export const DATA: [number, number][] = [[1, 2.1], [2, 3.9], [3, 6.2], [4, 7.8], [5, 10.1]];
export const loss = (w: number) => DATA.reduce((a, [x, y]) => a + (w * x - y) ** 2, 0) / DATA.length;
export const LAPIS = [3, 4, 4, 1];
export const CITRA = [[0, 0, 1, 1, 0], [0, 1, 1, 1, 0], [1, 1, 0, 1, 1], [0, 1, 1, 1, 0], [0, 0, 1, 0, 0]];
export const KERNEL = [[1, 0, -1], [1, 0, -1], [1, 0, -1]];
export const hasilKonv = (r: number, c: number) => KERNEL.reduce((a, b, i) => a + b.reduce((x, k, j) => x + k * CITRA[r + i]![c + j]!, 0), 0);

function skGd(): Skenario<S> {
  const lr = 0.02;
  const ws = [0.2];
  for (let k = 0; k < 6; k++) { const w = ws[ws.length - 1]!; const grad = DATA.reduce((a, [x, y]) => a + 2 * (w * x - y) * x, 0) / DATA.length; ws.push(w - lr * grad); }
  const L: Langkah<S>[] = [{ baris: [1, 2], kata: 'Model `y = w·x`. Loss MSE membentuk **lembah**; tujuan kita mencari w di dasar lembah. Mulai dari tebakan w = 0.2: garisnya terlalu landai.', s: { gd: { w: ws[0]!, jejak: [], lr }, out: [`w=0.20 loss=${loss(0.2).toFixed(2)}`] } }];
  ws.slice(1, 5).forEach((w, k) => L.push({ baris: [4, 5, 6], kata: k === 0 ? 'Hitung **gradien** (kemiringan lembah di posisi bola), lalu melangkah berlawanan arah: `w -= lr * grad`. Garis merah ikut menegak.' : `Langkah ${k + 1}: makin dekat dasar, kemiringan mengecil, langkah ikut mengecil.`, efek: k === 0 ? 'percik' : undefined, s: { gd: { w, jejak: ws.slice(0, k + 1), lr }, out: ws.slice(0, k + 2).map((x) => `w=${x.toFixed(2)} loss=${loss(x).toFixed(2)}`).slice(-4) } }));
  L.push({ baris: [3], kata: '`lr` (learning rate) menentukan besar langkah. Terlalu besar: bola melompati lembah dan meledak; terlalu kecil: lambat sekali.', mood: 'mikir', s: { gd: { w: ws[6]!, jejak: ws.slice(0, 6), lr }, out: [`w=${ws[6]!.toFixed(2)} loss=${loss(ws[6]!).toFixed(2)}`, 'lr=0.2 → meledak', 'lr=0.0001 → lambat'] } });
  return { id: 'gd', nama: 'gradient descent', kode: `def mse(w, x, y):
    return np.mean((w * x - y) ** 2)
lr, w = 0.02, 0.2
for _ in range(100):
    grad = np.mean(2 * (w * x - y) * x)
    w -= lr * grad`, langkah: L };
}

function skSigmoid(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '**Sigmoid** memeras angka berapa pun ke rentang 0–1: dipakai regression logistik untuk mengubah skor menjadi peluang.', s: { sig: {}, out: [] } },
    { baris: [1, 2], kata: 'z = 0 → 0.5 (ragu-ragu).', s: { sig: { z: 0 }, out: ['0.5'] } },
    { baris: [1, 2], kata: 'z = 3 → 0.953: cukup yakin kelas 1.', efek: 'percik', s: { sig: { z: 3 }, out: ['0.5', '0.953'] } },
    { baris: [2], kata: 'Masalah: untuk z = −1000, `np.exp(-z)` = exp(1000) **overflow** jadi inf dan muncul peringatan.', siapa: 'cek', vonis: 'tolak', efek: 'tolak', s: { sig: { z: -7, meledak: true }, out: ['0.5', '0.953', 'RuntimeWarning: overflow'] } },
    { baris: [4, 5, 6, 7], kata: 'Versi **stabil**: untuk z negatif pakai bentuk `exp(z) / (1 + exp(z))`, yang tidak pernah menghitung exp dari angka besar positif. Hasilnya sama, tanpa overflow.', mood: 'bangga', efek: 'sukses', siapa: 'cek', vonis: 'ok', s: { sig: { z: -7, stabil: true }, out: ['0.5', '0.953', 'stabil: 0.0 ✓'] } },
  ];
  return { id: 'sigmoid', nama: 'sigmoid stabil', kode: `def sigmoid_naif(z):
    return 1 / (1 + np.exp(-z))

def sigmoid(z):
    out = np.empty_like(z, dtype=float)
    pos = z >= 0
    out[pos] = 1 / (1 + np.exp(-z[pos]))
    out[~pos] = np.exp(z[~pos]) / (1 + np.exp(z[~pos]))
    return out`, langkah: L.map((l, k) => ({ ...l, baris: [[1, 2], [1, 2], [1, 2], [2], [4, 5, 6, 7, 8, 9]][k] })) };
}

function skMlp(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '**MLP**: lapisan neuron yang saling terhubung. Setiap garis adalah satu bobot.', s: { mlp: { arah: 'diam' }, out: [] } },
    { baris: [4, 5, 6], kata: '**Forward pass**: input mengalir maju lapis demi lapis: `h = relu(X @ W1 + b1)` …sampai output peluang.', efek: 'percik', s: { mlp: { arah: 'maju' }, out: ['forward ok'] } },
    { baris: [7], kata: 'Bandingkan dengan label → **loss** (binary cross-entropy).', mood: 'mikir', s: { mlp: { arah: 'diam', loss: '0.693' }, out: ['forward ok', 'loss 0.693'] } },
    { baris: [9, 10, 11], kata: '**Backpropagation**: gradien loss mengalir **mundur** (merah) dengan chain rule, memberi tahu setiap bobot ke arah mana harus bergeser.', mood: 'kaget', efek: 'percik', s: { mlp: { arah: 'mundur', loss: '0.693' }, out: ['forward ok', 'loss 0.693', 'dW1, dW2, dW3'] } },
    { baris: [12], kata: 'Bobot diperbarui, lalu diulang ribuan kali: loss turun. Cek gradien dengan selisih numerik kecil untuk memastikan backprop benar.', mood: 'bangga', efek: 'sukses', s: { mlp: { arah: 'maju', loss: '0.081' }, out: ['forward ok', 'loss 0.693', 'dW1, dW2, dW3', 'epoch 500 loss 0.081'] } },
  ];
  return { id: 'mlp', nama: 'MLP & backprop', kode: `W1, W2, W3 = init(3, 4), init(4, 4), init(4, 1)

def maju(X):
    h1 = relu(X @ W1 + b1)
    h2 = relu(h1 @ W2 + b2)
    return sigmoid(h2 @ W3 + b3)
loss = bce(y, p)

d3 = (p - y) / len(y)
d2 = (d3 @ W3.T) * (h2 > 0)
d1 = (d2 @ W2.T) * (h1 > 0)
W3 -= lr * h2.T @ d3`, langkah: L };
}

function skKonv(): Skenario<S> {
  const semua = Array.from({ length: 9 }, (_, j) => hasilKonv(Math.floor(j / 3), j % 3));
  const L: Langkah<S>[] = [{ baris: [1], kata: '**Konvolusi**: kernel 3×3 kecil bergeser di atas citra. Di setiap posisi: kalikan per elemen, jumlahkan → satu angka.', s: { konv: { pos: -1, peta: Array(9).fill(null) }, out: [] } }];
  [0, 1, 2, 4, 8].forEach((p, k) => L.push({ baris: [3, 4, 5], kata: k === 0 ? `Posisi kiri atas: hasilnya ${semua[0]}. Kernel ini mendeteksi **tepi vertikal** (kiri terang, kanan gelap = positif).` : k === 4 ? 'Semua posisi selesai: feature map 3×3. Satu kernel = satu pola yang dicari; CNN mempelajari isi kernel sendiri.' : `Geser → posisi ${p + 1}: ${semua[p]}.`, efek: k === 4 ? 'percik' : undefined, s: { konv: { pos: p, peta: semua.map((v, j) => (j <= p ? v : null)) }, out: [] } }));
  L.push({ baris: [7], kata: '**Max pooling** mengambil nilai terbesar di jendela: ukuran mengecil, respons terkuat dipertahankan.', mood: 'bangga', efek: 'sukses', s: { konv: { pos: -1, peta: semua, pool: true }, out: [`max = ${Math.max(...semua)}`] } });
  return { id: 'konv', nama: 'konvolusi & pooling', kode: `out = np.zeros((3, 3))
for i in range(3):
    for j in range(3):
        jendela = citra[i:i + 3, j:j + 3]
        out[i, j] = np.sum(jendela * kernel)

pooled = out.max()`, langkah: L };
}

function skAdam(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'Lembah loss yang **memanjang**: curam ke atas-bawah, landai ke kanan-kiri. Dasarnya di titik kuning.', s: { opt: { langkah: 0 }, out: [] } },
    { baris: [2], kata: 'SGD (merah muda) memantul zig-zag di sisi curam dan maju pelan di arah landai.', mood: 'mikir', s: { opt: { langkah: 6 }, out: [] } },
    { baris: [4, 5, 6, 7], kata: '**Adam** menyimpan rata-rata gradien (*momentum* `m`) dan rata-rata kuadratnya (`v`), sehingga setiap arah mendapat ukuran langkah sendiri: jalurnya mulus menuju dasar.', efek: 'percik', s: { opt: { langkah: 14 }, out: ['sgd   loss 0.42', 'adam  loss 0.003'] } },
    { baris: [9], kata: '**Jadwal laju belajar**: lr dikecilkan bertahap (step decay / cosine) agar langkah besar di awal dan halus di akhir.', mood: 'bangga', efek: 'sukses', s: { opt: { langkah: 14, jadwal: true }, out: ['sgd   loss 0.42', 'adam  loss 0.003', 'lr: 0.01 → 0.0025'] } },
  ];
  return { id: 'adam', nama: 'Adam & jadwal lr', kode: `w -= lr * g                                   # SGD

m = b1 * m + (1 - b1) * g
v = b2 * v + (1 - b2) * g ** 2
m_hat, v_hat = m / (1 - b1 ** t), v / (1 - b2 ** t)
w -= lr * m_hat / (np.sqrt(v_hat) + eps)       # Adam

lr = lr0 * 0.5 ** (epoch // 10)               # step decay`, langkah: L };
}

function skKmeans(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: 'K-Means dari nol. Titik belum punya kelompok.', s: { km: { tahap: 0, pusat: [] }, out: [] } },
    { baris: [2, 3, 4], kata: '**k-means++**: pusat pertama acak, pusat berikutnya dipilih dengan peluang sebanding jarak² ke pusat terdekat: cenderung **berjauhan**.', efek: 'percik', s: { km: { tahap: 1, pusat: [[120, 120], [420, 180], [250, 330]] }, out: ['init k-means++'] } },
    { baris: [6, 7], kata: '**Lloyd** langkah 1: setiap titik ikut pusat terdekat .', s: { km: { tahap: 2, pusat: [[120, 120], [420, 180], [250, 330]] }, out: ['init k-means++', 'iter 1'] } },
    { baris: [8], kata: 'Langkah 2: pusat pindah ke rata-rata anggotanya. Ulangi sampai tidak berubah.', mood: 'bangga', efek: 'sukses', s: { km: { tahap: 2, pusat: [[150, 140], [380, 150], [260, 300]] }, out: ['init k-means++', 'iter 1', 'iter 3: konvergen'] } },
  ];
  return { id: 'kmeans', nama: 'K-Means dari nol', kode: `pusat = [X[rng.integers(len(X))]]
while len(pusat) < k:
    d2 = np.min(((X[:, None] - np.array(pusat)) ** 2).sum(-1), axis=1)
    pusat.append(X[rng.choice(len(X), p=d2 / d2.sum())])
for _ in range(100):
    jarak = ((X[:, None] - pusat) ** 2).sum(-1)
    label = jarak.argmin(axis=1)
    baru = np.array([X[label == j].mean(axis=0) for j in range(k)])`, langkah: L };
}

export const DAFTAR = [skGd(), skSigmoid(), skMlp(), skKonv(), skAdam(), skKmeans()];
