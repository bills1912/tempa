/** Visual PyTorch: tensor sebagai tumpukan kubus isometrik (shape, reshape, indexing), autograd sebagai graf
 * komputasi (nilai maju, gradien mundur), nn.Module sebagai kotak bersarang, training loop sebagai roda lima langkah
 * dengan kurva loss yang turun, dan DataLoader yang mengocok data ke nampan batch + softmax klasifikasi. */
import { motion } from 'motion/react';
import { PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { MONO, T, TerminalPy } from './bersama';

type Simpul = { id: string; label: string; x: number; y: number; nilai?: string; grad?: string; dari?: string[] };
type S = {
  kubus?: { baris: number; kolom: number; tumpuk: number; sorot?: (r: number, c: number) => boolean; label: string };
  graf?: { simpul: Simpul[]; arah?: 'maju' | 'mundur' };
  modul?: { lapis: { nama: string; param: string }[]; aktif: number; total?: string };
  roda?: { langkah: number; loss: number[] };
  loader?: { n: number; batch: number; kocok: boolean; tampil: number; softmax?: number[] };
  out: string[];
};

function Kubus({ x, y, warna, on }: { x: number; y: number; warna: string; on?: boolean }) {
  const s = 26;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0 L${s} ${-s / 2} L${2 * s} 0 L${s} ${s / 2} Z`} fill={on ? '#fde68a' : warna} />
      <path d={`M0 0 L${s} ${s / 2} L${s} ${s * 1.5} L0 ${s} Z`} fill={on ? '#facc15' : warna} filter="brightness(0.75)" opacity={0.85} />
      <path d={`M${2 * s} 0 L${s} ${s / 2} L${s} ${s * 1.5} L${2 * s} ${s} Z`} fill={on ? '#eab308' : warna} opacity={0.6} />
    </g>
  );
}

function Tumpukan({ k }: { k: NonNullable<S['kubus']> }) {
  const kubus: { r: number; c: number; z: number }[] = [];
  for (let z = k.tumpuk - 1; z >= 0; z--) for (let r = 0; r < k.baris; r++) for (let c = k.kolom - 1; c >= 0; c--) kubus.push({ r, c, z });
  return (
    <g>
      <T x={60} y={70} ukuran={13} warna="#fde68a" mono>{k.label}</T>
      {kubus.map(({ r, c, z }, j) => (
        <motion.g key={`${k.baris}-${k.kolom}-${k.tumpuk}-${r}-${c}-${z}`} initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: j * 0.012, type: 'spring', stiffness: 140, damping: 14 }}>
          <Kubus x={150 + c * 26 + r * 26 + z * 14} y={150 + r * 13 - c * 13 + z * 34 + 40} warna={['#f97316', '#3b82f6', '#22c55e'][z % 3]!} on={k.sorot?.(r, c)} />
        </motion.g>
      ))}
    </g>
  );
}

function Graf({ g }: { g: NonNullable<S['graf']> }) {
  const p = new Map(g.simpul.map((s) => [s.id, s]));
  return (
    <g>
      {g.simpul.flatMap((s) => (s.dari ?? []).map((d) => {
        const a = p.get(d)!;
        return (
          <g key={`${d}-${s.id}`}>
            <line x1={a.x} y1={a.y} x2={s.x} y2={s.y} stroke="#475569" strokeWidth={3} />
            {g.arah && <motion.circle r={5} fill={g.arah === 'maju' ? '#fde68a' : '#f43f5e'} animate={g.arah === 'maju' ? { cx: [a.x, s.x], cy: [a.y, s.y] } : { cx: [s.x, a.x], cy: [s.y, a.y] }} transition={{ duration: 0.9, repeat: Infinity, repeatDelay: 0.6 }} />}
          </g>
        );
      }))}
      {g.simpul.map((s) => {
        const op = !/^[a-z]$/.test(s.label) && s.label !== 'loss';
        return (
          <g key={s.id} transform={`translate(${s.x} ${s.y})`}>
            {op ? <rect x={-30} y={-22} width={60} height={44} rx={14} fill="#4c1d95" stroke="#c4b5fd" strokeWidth={2} /> : <circle r={28} fill={s.label === 'loss' ? '#b45309' : '#0e7490'} stroke="#e0f2fe" strokeWidth={2} />}
            <text textAnchor="middle" y={5} fontSize={14} fontWeight={900} fill="#fff" fontFamily={MONO}>{s.label}</text>
            {s.nilai && <motion.text key={s.nilai} y={-34} textAnchor="middle" fontSize={11.5} fontWeight={900} fill="#fde68a" fontFamily={MONO} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{s.nilai}</motion.text>}
            {s.grad && <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 12 }}><rect x={-38} y={30} width={76} height={22} rx={8} fill="#7f1d1d" /><text y={46} textAnchor="middle" fontSize={11} fontWeight={900} fill="#fecaca" fontFamily={MONO}>grad {s.grad}</text></motion.g>}
          </g>
        );
      })}
    </g>
  );
}

function Modul({ m }: { m: NonNullable<S['modul']> }) {
  return (
    <g>
      <rect x={40} y={80} width={500} height={250} rx={24} fill="#1e1b4b" stroke="#818cf8" strokeWidth={2} />
      <text x={60} y={108} fontSize={13} fontWeight={900} fill="#c7d2fe" fontFamily={MONO}>class Jaringan(nn.Module)</text>
      <rect x={60} y={124} width={460} height={190} rx={18} fill="#312e81" stroke="#a5b4fc" strokeDasharray="6 5" />
      <text x={76} y={146} fontSize={11.5} fontWeight={900} fill="#e0e7ff" fontFamily={MONO}>nn.Sequential</text>
      {m.lapis.map((l, k) => (
        <g key={l.nama + k} transform={`translate(${80 + k * 110} 170)`}>
          <motion.rect width={96} height={110} rx={16} initial={false} animate={{ fill: k === m.aktif ? '#7c3aed' : '#4c1d95', y: k === m.aktif ? -6 : 0 }} stroke={k === m.aktif ? '#fde68a' : '#a78bfa'} strokeWidth={2} />
          <text x={48} y={44} textAnchor="middle" fontSize={12} fontWeight={900} fill="#fff" fontFamily={MONO}>{l.nama}</text>
          <text x={48} y={72} textAnchor="middle" fontSize={10.5} fontWeight={800} fill="#ddd6fe" fontFamily={MONO}>{l.param}</text>
          {k < m.lapis.length - 1 && <path d="M 98 55 H 112" stroke="#fde68a" strokeWidth={3} />}
        </g>
      ))}
      {m.aktif >= 0 && <motion.circle r={8} fill="#fde68a" initial={false} animate={{ cx: 128 + m.aktif * 110, cy: 160 }} transition={{ type: 'spring', stiffness: 80, damping: 12 }} />}
      {m.total && <T x={60} y={356} ukuran={13} warna="#fde68a" mono>{m.total}</T>}
    </g>
  );
}

const LANGKAH_LOOP = ['pred = model(X)', 'loss = fn(pred, y)', 'opt.zero_grad()', 'loss.backward()', 'opt.step()'];
function Roda({ r }: { r: NonNullable<S['roda']> }) {
  const cx = 170, cy = 230, R = 120;
  return (
    <g>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#334155" strokeWidth={14} />
      {(() => {
        const a = (((r.langkah % 5) + 0.5) / 5) * Math.PI * 2 - Math.PI / 2;
        const a0 = a - Math.PI / 5, a1 = a + Math.PI / 5;
        const d = `M ${cx + Math.cos(a0) * R} ${cy + Math.sin(a0) * R} A ${R} ${R} 0 0 1 ${cx + Math.cos(a1) * R} ${cy + Math.sin(a1) * R}`;
        return <motion.path initial={false} animate={{ d }} stroke="var(--a-400)" strokeWidth={14} strokeLinecap="round" fill="none" transition={{ duration: 0.6, ease: 'easeInOut' }} />;
      })()}
      {LANGKAH_LOOP.map((t, k) => {
        const a = ((k + 0.5) / 5) * Math.PI * 2 - Math.PI / 2;
        const x = cx + Math.cos(a) * (R + 4), y = cy + Math.sin(a) * (R + 4);
        const on = r.langkah % 5 === k;
        return (
          <g key={t} transform={`translate(${x} ${y})`}>
            <motion.rect x={-70} y={-15} width={140} height={30} rx={11} initial={false} animate={{ fill: on ? '#facc15' : '#0f172a', scale: on ? 1.08 : 1 }} stroke="#ffffff22" />
            <text textAnchor="middle" y={5} fontSize={10.5} fontWeight={900} fill={on ? '#0b0e1c' : '#e2e8f0'} fontFamily={MONO}>{t}</text>
          </g>
        );
      })}
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize={12} fontWeight={900} fill="#94a3b8">epoch</text>
      <motion.text key={Math.floor(r.langkah / 5)} x={cx} y={cy + 26} textAnchor="middle" fontSize={26} fontWeight={900} fill="#fff" fontFamily={MONO} initial={{ scale: 1.5 }} animate={{ scale: 1 }}>{Math.floor(r.langkah / 5) + 1}</motion.text>
      {/* kurva loss */}
      <g transform="translate(340 100)">
        <rect width={190} height={160} rx={14} fill="#0f172a" stroke="#ffffff14" />
        <text x={10} y={18} fontSize={10.5} fontWeight={900} fill="#fbbf24" fontFamily={MONO}>loss</text>
        {r.loss.length > 1 && <motion.path d={r.loss.map((v, k) => `${k ? 'L' : 'M'} ${14 + (k / 9) * 166} ${148 - v * 120}`).join(' ')} stroke="#fbbf24" strokeWidth={3} fill="none" initial={false} animate={{ pathLength: 1 }} />}
        {r.loss.map((v, k) => <circle key={k} cx={14 + (k / 9) * 166} cy={148 - v * 120} r={3.5} fill="#fde68a" />)}
      </g>
    </g>
  );
}

function Loader({ l }: { l: NonNullable<S['loader']> }) {
  const urut = Array.from({ length: l.n }, (_, k) => k);
  const acak = l.kocok ? [...urut].sort((a, b) => ((a * 7) % l.n) - ((b * 7) % l.n)) : urut;
  return (
    <g>
      {Array.from({ length: Math.ceil(l.n / l.batch) }, (_, b) => (
        <g key={b} transform={`translate(${60 + b * 120} 250)`} opacity={b < l.tampil ? 1 : 0.35}>
          <rect width={104} height={96} rx={14} fill="#1e293b" stroke={b < l.tampil ? '#a3e635' : '#334155'} strokeWidth={2} />
          <text x={52} y={116} textAnchor="middle" fontSize={10.5} fontWeight={900} fill="#bef264">batch {b + 1}</text>
        </g>
      ))}
      {urut.map((id) => {
        const pos = acak.indexOf(id);
        const b = Math.floor(pos / l.batch), j = pos % l.batch;
        const masuk = b < l.tampil;
        return (
          <motion.g key={id} initial={false} animate={masuk ? { x: 74 + b * 120 + (j % 2) * 42, y: 258 + Math.floor(j / 2) * 42 } : { x: 60 + (id % 8) * 56, y: 110 + Math.floor(id / 8) * 50 }} transition={{ type: 'spring', stiffness: 70, damping: 12, delay: masuk ? j * 0.08 : 0 }}>
            <rect width={34} height={34} rx={9} fill={['#38bdf8', '#f472b6', '#a3e635'][id % 3]} />
            <text x={17} y={22} textAnchor="middle" fontSize={11} fontWeight={900} fill="#0b0e1c" fontFamily={MONO}>{id}</text>
          </motion.g>
        );
      })}
      {l.softmax && (
        <g transform="translate(330 60)">
          <text fontSize={11} fontWeight={900} fill="#fde68a" fontFamily={MONO}>softmax → peluang kelas</text>
          {l.softmax.map((p, k) => (
            <g key={k} transform={`translate(0 ${18 + k * 26})`}>
              <text x={0} y={14} fontSize={11} fontWeight={800} fill="#e2e8f0" fontFamily={MONO}>{['kucing', 'anjing', 'burung'][k]}</text>
              <motion.rect x={60} y={2} height={16} rx={6} fill={['#38bdf8', '#f472b6', '#a3e635'][k]} initial={{ width: 0 }} animate={{ width: p * 140 }} />
              <text x={64 + p * 140} y={14} fontSize={11} fontWeight={900} fill="#fff" fontFamily={MONO}>{p.toFixed(2)}</text>
            </g>
          ))}
        </g>
      )}
    </g>
  );
}

function Gambar({ s }: { s: S }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      {s.kubus && <Tumpukan k={s.kubus} />}
      {s.graf && <Graf g={s.graf} />}
      {s.modul && <Modul m={s.modul} />}
      {s.roda && <Roda r={s.roda} />}
      {s.loader && <Loader l={s.loader} />}
      <foreignObject x={560} y={290} width={225} height={150}>
        <TerminalPy baris={s.out} />
      </foreignObject>
    </svg>
  );
}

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

const DAFTAR = [skTensor(), skAutograd(), skModul(), skLoop(), skLoader()];

export default function Torch({ skenario }: { skenario?: string }) {
  return <PanggungLangkah<S> py judul="Bengkel PyTorch" skenario={DAFTAR} awal={skenario} Gambar={Gambar} />;
}
