import type { Langkah, Skenario } from '../../Panggung';

export type Simpul = { id: string; label: string; x: number; y: number; nilai?: string; grad?: string; dari?: string[] };
export type S = {
  kubus?: { baris: number; kolom: number; tumpuk: number; sorot?: (r: number, c: number) => boolean; label: string };
  graf?: { simpul: Simpul[]; arah?: 'maju' | 'mundur' };
  modul?: { lapis: { nama: string; param: string }[]; aktif: number; total?: string };
  roda?: { langkah: number; loss: number[] };
  loader?: { n: number; batch: number; kocok: boolean; tampil: number; softmax?: number[] };
  out: string[];
};

export const LANGKAH_LOOP = ['pred = model(X)', 'loss = fn(pred, y)', 'opt.zero_grad()', 'loss.backward()', 'opt.step()'];

function skTensor(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: '**Tensor** = array multidimensi milik PyTorch (mirip NumPy) yang bisa berjalan di GPU dan mencatat gradien. Di sini shape `(4, 3)`: 4 sampel, 3 feature.', s: { kubus: { baris: 4, kolom: 3, tumpuk: 1, label: 'x.shape = (4, 3)' }, out: ['torch.Size([4, 3]) torch.float32'] } },
    { baris: [2], kata: 'Satu batch citra RGB punya lebih banyak dimensi: `(batch, channel, tinggi, lebar)`. Tumpukan warna = channel.', mood: 'kaget', efek: 'percik', s: { kubus: { baris: 3, kolom: 3, tumpuk: 3, label: 'img.shape = (1, 3, 3, 3)' }, out: ['torch.Size([4, 3]) torch.float32', 'torch.Size([1, 3, 3, 3])'] } },
    { baris: [3], kata: '`x[:, 0]` mengambil kolom pertama dari setiap baris (kubus kuning).', s: { kubus: { baris: 4, kolom: 3, tumpuk: 1, label: 'x[:, 0]', sorot: (_r, c) => c === 0 }, out: ['torch.Size([4, 3]) torch.float32', 'torch.Size([1, 3, 3, 3])', 'tensor([...]) (4,)'] } },
    { baris: [4], kata: '`view` / `reshape` menata ulang kubus yang sama: 12 elemen menjadi `(2, 6)`. Jumlah elemen harus tetap.', s: { kubus: { baris: 2, kolom: 6, tumpuk: 1, label: 'x.view(2, 6)' }, out: ['torch.Size([4, 3]) torch.float32', 'torch.Size([1, 3, 3, 3])', 'tensor([...]) (4,)', 'torch.Size([2, 6])'] } },
    { baris: [5], kata: 'Model dan data harus di **device yang sama** dan dtype cocok (`float32`). Error paling umum pemula: shape, dtype, atau device tidak cocok.', mood: 'mikir', siapa: 'cek', s: { kubus: { baris: 2, kolom: 6, tumpuk: 1, label: 'x.to(device)' }, out: ['torch.Size([4, 3]) torch.float32', 'torch.Size([1, 3, 3, 3])', 'tensor([...]) (4,)', 'torch.Size([2, 6])', 'device: cpu'] } },
  ];
  return { id: 'tensor', nama: 'tensor', kode: `x = torch.tensor(data, dtype=torch.float32)     # (4, 3)
img = torch.rand(1, 3, 3, 3)                    # (B, C, H, W)
kolom0 = x[:, 0]
y = x.view(2, 6)
x = x.to("cuda" if torch.cuda.is_available() else "cpu")`, langkah: L };
}

function skAutograd(): Skenario<S> {
  const base: Simpul[] = [
    { id: 'x', label: 'x', x: 80, y: 140 }, { id: 'w', label: 'w', x: 80, y: 260 }, { id: 'kali', label: '×', x: 220, y: 200, dari: ['x', 'w'] },
    { id: 'b', label: 'b', x: 220, y: 330 }, { id: 'tambah', label: '+', x: 350, y: 250, dari: ['kali', 'b'] }, { id: 'loss', label: 'loss', x: 480, y: 250, dari: ['tambah'] },
  ];
  const isi = (n: Record<string, string>, g: Record<string, string> = {}) => base.map((s) => ({ ...s, nilai: n[s.id], grad: g[s.id] }));
  const L: Langkah<S>[] = [
    { baris: [1, 2], kata: '`requires_grad=True` membuat PyTorch **mencatat** setiap operasi menjadi graf komputasi.', s: { graf: { simpul: isi({ x: '2.0', w: '3.0', b: '1.0' }) }, out: [] } },
    { baris: [3, 4], kata: 'Forward: nilai mengalir maju: 2 × 3 = 6, + 1 = 7, loss = (7 − 10)² = 9.', efek: 'percik', s: { graf: { simpul: isi({ x: '2.0', w: '3.0', b: '1.0', kali: '6', tambah: '7', loss: '9' }), arah: 'maju' }, out: ['loss = 9.0'] } },
    { baris: [5], kata: '`loss.backward()`: gradien mengalir **mundur** lewat chain rule. dloss/dw = 2(7 − 10) × x = −12.', mood: 'kaget', efek: 'percik', s: { graf: { simpul: isi({ x: '2.0', w: '3.0', b: '1.0', kali: '6', tambah: '7', loss: '9' }, { w: '-12', b: '-6' }), arah: 'mundur' }, out: ['loss = 9.0', 'w.grad = -12.0', 'b.grad = -6.0'] } },
    { baris: [7, 8, 9], kata: 'Update di dalam `torch.no_grad()` (jangan dicatat), lalu **nolkan** gradien: PyTorch **menjumlahkan** gradien setiap kali `backward` dipanggil.', mood: 'mikir', siapa: 'cek', s: { graf: { simpul: isi({ x: '2.0', w: '3.12', b: '1.06' }) }, out: ['loss = 9.0', 'w.grad = -12.0', 'b.grad = -6.0', 'w = 3.12  b = 1.06'] } },
  ];
  return { id: 'autograd', nama: 'autograd', kode: `w = torch.tensor(3.0, requires_grad=True)
b = torch.tensor(1.0, requires_grad=True)
pred = w * x + b
loss = (pred - y) ** 2
loss.backward()
print(w.grad, b.grad)
with torch.no_grad():
    w -= 0.01 * w.grad
    b -= 0.01 * b.grad
w.grad.zero_(); b.grad.zero_()`, langkah: L.map((l, k) => ({ ...l, baris: [[1, 2], [3, 4], [5, 6], [7, 8, 9, 10]][k] })) };
}

function skModul(): Skenario<S> {
  const lapis = [{ nama: 'Linear', param: '8→16' }, { nama: 'ReLU', param: '0 param' }, { nama: 'Dropout', param: 'p=0.2' }, { nama: 'Linear', param: '16→1' }];
  const L: Langkah<S>[] = [{ baris: [1, 2, 3], kata: '`nn.Module` adalah wadah model. Layer didaftarkan di `__init__`; di sini lewat `nn.Sequential`.', s: { modul: { lapis, aktif: -1 }, out: [] } }];
  lapis.forEach((l, k) => L.push({ baris: [10, 11], kata: k === 0 ? '`forward` dijalankan saat memanggil `model(x)`: data melewati layer satu per satu. `Linear(8, 16)` = `x @ W.T + b`.' : k === 1 ? 'ReLU memotong nilai negatif jadi 0: sumber non-linearitas.' : k === 2 ? 'Dropout mematikan 20% neuron acak **hanya saat** `model.train()`; nonaktif di `model.eval()`.' : 'Linear terakhir memberi 1 angka (logit).', efek: k === 3 ? 'percik' : undefined, s: { modul: { lapis, aktif: k }, out: k === 3 ? ['torch.Size([32, 1])'] : [] } }));
  L.push({ baris: [13], kata: 'Semua bobot terdaftar otomatis di `model.parameters()`: 8×16+16 + 16×1+1 = **161** parameter, siap diberikan ke optimizer.', mood: 'bangga', efek: 'sukses', s: { modul: { lapis, aktif: -1, total: 'parameter: 161' }, out: ['torch.Size([32, 1])', '161'] } });
  return { id: 'modul', nama: 'nn.Module', kode: `class Jaringan(nn.Module):
    def __init__(self):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(8, 16), nn.ReLU(), nn.Dropout(0.2), nn.Linear(16, 1),
        )

    def forward(self, x):
        return self.net(x)

model = Jaringan()
print(model(torch.rand(32, 8)).shape)
print(sum(p.numel() for p in model.parameters()))`, langkah: L.map((l, k) => ({ ...l, baris: k === 0 ? [1, 2, 3, 4, 5, 6] : k === L.length - 1 ? [13] : [8, 9, 12] })) };
}

function skLoop(): Skenario<S> {
  const lossAll = [1.0, 0.72, 0.55, 0.43, 0.35, 0.3, 0.27, 0.25, 0.24, 0.23];
  const L: Langkah<S>[] = LANGKAH_LOOP.map((t, k): Langkah<S> => ({ baris: [k + 3], kata: ['**1. Forward**: model membuat prediksi.', '**2. Loss**: seberapa salah prediksinya.', '**3. zero_grad**: hapus gradien sisa langkah lalu (ingat: gradien menumpuk).', '**4. backward**: hitung gradien semua parameter.', '**5. step**: optimizer memperbarui bobot. Satu putaran roda selesai.'][k]!, efek: k === 4 ? 'percik' : undefined, s: { roda: { langkah: k, loss: lossAll.slice(0, 1) }, out: k === 4 ? ['epoch 1 loss 1.000'] : [] } }));
  L.push({ baris: [2], kata: 'Roda diputar untuk setiap batch, setiap epoch. Kurva loss turun: model belajar. Urutan lima langkah ini **selalu sama** di hampir semua proyek PyTorch.', mood: 'bangga', efek: 'sukses', s: { roda: { langkah: 49, loss: lossAll }, out: ['epoch 1 loss 1.000', 'epoch 5 loss 0.350', 'epoch 10 loss 0.230'] } });
  L.push({ baris: [8, 9, 10], kata: 'Evaluasi dengan `model.eval()` dan `torch.no_grad()`: Dropout/BatchNorm berganti mode dan tidak ada graf yang dicatat.', mood: 'jelas', siapa: 'cek', s: { roda: { langkah: 49, loss: lossAll }, out: ['epoch 1 loss 1.000', 'epoch 5 loss 0.350', 'epoch 10 loss 0.230', 'val loss 0.251'] } });
  return { id: 'loop', nama: 'training loop', kode: `opt = torch.optim.Adam(model.parameters(), lr=1e-3)
for epoch in range(10):
    pred = model(X)
    loss = loss_fn(pred, y)
    opt.zero_grad()
    loss.backward()
    opt.step()
model.eval()
with torch.no_grad():
    val_loss = loss_fn(model(X_val), y_val)`, langkah: L };
}

function skLoader(): Skenario<S> {
  const L: Langkah<S>[] = [
    { baris: [1], kata: '`TensorDataset` membungkus pasangan (X, y) per sampel: 16 sampel bernomor.', s: { loader: { n: 16, batch: 4, kocok: false, tampil: 0 }, out: ['len = 16'] } },
    { baris: [2], kata: '`DataLoader(batch_size=4, shuffle=True)`: setiap epoch urutannya **dikocok**, lalu dipotong menjadi nampan berisi 4.', efek: 'percik', s: { loader: { n: 16, batch: 4, kocok: true, tampil: 2 }, out: ['len = 16', 'xb (4, 8) yb (4,)'] } },
    { baris: [3, 4], kata: 'Mini-batch membuat training muat di memori dan gradiennya sedikit "berisik" (justru membantu keluar dari lembah sempit).', s: { loader: { n: 16, batch: 4, kocok: true, tampil: 4 }, out: ['len = 16', 'xb (4, 8) yb (4,)', '4 batch / epoch'] } },
    { baris: [6, 7], kata: 'Klasifikasi multi-kelas: output = **logit** per kelas. `CrossEntropyLoss` sudah memuat softmax; untuk membaca peluang pakai `softmax`, kelas = `argmax`.', mood: 'bangga', efek: 'sukses', s: { loader: { n: 16, batch: 4, kocok: true, tampil: 4, softmax: [0.71, 0.21, 0.08] }, out: ['len = 16', 'xb (4, 8) yb (4,)', '4 batch / epoch', 'pred: kucing (0.71)'] } },
  ];
  return { id: 'loader', nama: 'DataLoader & klasifikasi', kode: `ds = TensorDataset(X, y)
dl = DataLoader(ds, batch_size=4, shuffle=True)
for xb, yb in dl:
    loss = nn.CrossEntropyLoss()(model(xb), yb)

p = torch.softmax(model(x1), dim=1)
kelas = p.argmax(dim=1)`, langkah: L };
}

export const DAFTAR = [skTensor(), skAutograd(), skModul(), skLoop(), skLoader()];
