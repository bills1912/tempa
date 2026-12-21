/** Visual: if / else if / else dan match sebagai persimpangan jalan. Token nilai berjalan ke gerbang,
 * gerbang menyala hijau (true / cocok) atau merah, lalu token keluar di jalur pemenang. */
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Geser, PanggungLangkah, type Langkah, type Skenario } from '../Panggung';
import { GelembungError, useLintasan } from './bersama';

type Gerbang = { label: string; hasil?: boolean };
type S = { gerbang: Gerbang[]; keluaran: string[]; posisi: number; keluarDi?: number; nilai: string; hasil?: string; error?: { kode: string; teks: string } };

const WARNA_KELUAR = ['#fb7185', '#fbbf24', '#38bdf8', '#a78bfa', '#94a3b8'];

function Gambar({ s, judulHasil }: { s: S; judulHasil: string }) {
  const n = s.gerbang.length;
  const jarak = 330 / Math.max(n, 1);
  const yG = (i: number) => 70 + i * jarak + jarak / 2 - 20;
  const token = s.keluarDi !== undefined ? { x: 640, y: yG(s.keluarDi) } : s.posisi < 0 ? { x: 120, y: 40 } : { x: 230, y: yG(s.posisi) };
  const lintas = useLintasan(token, 'jalan', 1.2);
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <defs>
        <filter id="glow-k"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      {/* jalan utama */}
      <path d={`M120 40 L230 40 L230 ${yG(n - 1) + 40}`} stroke="#2b3157" strokeWidth={34} fill="none" strokeLinecap="round" />
      <motion.path d={`M120 40 L230 40 L230 ${yG(n - 1) + 40}`} stroke="#ffffff33" strokeWidth={2} strokeDasharray="10 12" fill="none" animate={{ strokeDashoffset: [0, -44] }} transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }} />
      {s.gerbang.map((g, i) => {
        const y = yG(i);
        const w = g.hasil === undefined ? '#7d97ff' : g.hasil ? '#34d399' : '#f43f5e';
        return (
          <g key={i}>
            <path d={`M230 ${y} L640 ${y}`} stroke="#2b3157" strokeWidth={26} strokeLinecap="round" />
            <motion.path d={`M230 ${y} L640 ${y}`} stroke={WARNA_KELUAR[i]} strokeWidth={4} strokeLinecap="round" initial={false}
              animate={{ pathLength: s.keluarDi === i ? 1 : 0, opacity: s.keluarDi === i ? 1 : 0 }} transition={{ duration: 0.7 }} filter="url(#glow-k)" />
            {/* gerbang diamond */}
            <motion.g initial={false} animate={{ scale: g.hasil === undefined ? 1 : [1, 1.18, 1] }} transition={{ duration: 0.4 }} style={{ originX: '330px', originY: `${y}px` }}>
              <rect x={268} y={y - 22} width={250} height={44} rx={14} fill="#141830" stroke={w} strokeWidth={2.5} filter={g.hasil !== undefined ? 'url(#glow-k)' : undefined} />
              <text x={393} y={y + 5} textAnchor="middle" fill="#e8ebf5" fontSize={14} fontWeight={700} fontFamily="ui-monospace,monospace">{g.label}</text>
              <AnimatePresence>
                {g.hasil !== undefined && (
                  <motion.g exit={{ opacity: 0 }} transform={`translate(530 ${y})`}><motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                    <circle r={13} fill={w} />
                    <text textAnchor="middle" y={5} fontSize={14} fontWeight={900} fill="#0d1020">{g.hasil ? '✓' : '✕'}</text>
                  </motion.g></motion.g>
                )}
              </AnimatePresence>
            </motion.g>
            {/* tempat keluar */}
            <g transform={`translate(680 ${y})`}>
              <rect x={-26} y={-24} width={110} height={48} rx={14} fill={s.keluarDi === i ? WARNA_KELUAR[i] : '#1b2040'} stroke={WARNA_KELUAR[i]} strokeWidth={2} opacity={s.keluarDi === undefined || s.keluarDi === i ? 1 : 0.35} />
              <text x={29} y={6} textAnchor="middle" fontSize={15} fontWeight={800} fill={s.keluarDi === i ? '#0d1020' : '#e8ebf5'} fontFamily="ui-monospace,monospace">{s.keluaran[i]}</text>
            </g>
          </g>
        );
      })}
      {/* token */}
      <motion.g initial={false} {...lintas}>
        <motion.circle r={34} fill="#ffd08a" opacity={0.18} animate={{ r: [30, 40, 30] }} transition={{ duration: 1.6, repeat: Infinity }} />
        <circle r={26} fill="#ffd08a" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} filter="url(#glow-k)" />
        <text textAnchor="middle" y={6} fontSize={16} fontWeight={900} fill="#2a1a0c" fontFamily="ui-monospace,monospace">{s.nilai}</text>
      </motion.g>
      <AnimatePresence>
        {s.hasil && (
          <motion.g key={s.hasil} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <rect x={20} y={380} width={250} height={46} rx={14} fill="#5a3a26" stroke="var(--a-300)" strokeWidth={2} />
            <text x={36} y={408} fill="#f6efe2" fontSize={14} fontWeight={800} fontFamily="ui-monospace,monospace">{judulHasil} = {s.hasil}</text>
          </motion.g>
        )}
      </AnimatePresence>
      <AnimatePresence>{s.error && <foreignObject x={150} y={4} width={500} height={60}><div className="flex justify-center"><GelembungError kode={s.error.kode} teks={s.error.teks} /></div></foreignObject>}</AnimatePresence>
    </svg>
  );
}

function skenarioIf(suhu: number): Skenario<S> {
  const syarat = [{ label: 'suhu > 35', cek: suhu > 35 }, { label: 'suhu > 25', cek: suhu > 25 }, { label: 'else', cek: true }];
  const keluaran = ['"panas"', '"hangat"', '"sejuk"'];
  const dasar: S = { gerbang: syarat.map((x) => ({ label: x.label })), keluaran, posisi: -1, nilai: String(suhu) };
  const langkah: Langkah<S>[] = [{ baris: [1], kata: `Token membawa nilai \`suhu = ${suhu}\`. Ia akan berhenti di setiap gerbang dari atas ke bawah.`, s: dasar }];
  const g = dasar.gerbang.map((x) => ({ ...x }));
  for (let i = 0; i < syarat.length; i++) {
    g[i] = { ...g[i]!, hasil: syarat[i]!.cek };
    const salin = g.map((x) => ({ ...x }));
    if (syarat[i]!.cek) {
      langkah.push({ baris: [2 + i * 2], mood: i === 2 ? 'jelas' : 'senang', efek: 'percik', kata: i === 2 ? 'Tidak ada syarat yang true, jadi jalur `else` yang dipakai. `else` tidak punya syarat: ia penampung sisa.' : `\`${syarat[i]!.label}\` bernilai **true**. Jalur ini dipilih, dan gerbang di bawahnya **tidak diperiksa lagi**.`, s: { ...dasar, gerbang: salin, posisi: i } });
      langkah.push({ baris: [3 + i * 2], kata: `Token keluar di cabang ${keluaran[i]}. Karena \`if\` adalah **expression**, cabang yang menang menjadi nilai seluruh \`if\`.`, mood: 'senang', s: { ...dasar, gerbang: salin, posisi: i, keluarDi: i } });
      langkah.push({ baris: [1], kata: `Nilai itu disimpan ke \`let status\`. Semua cabang wajib menghasilkan type yang sama (\`&str\`), kalau tidak, compiler menolak. Geser \`suhu\` lalu putar lagi!`, mood: 'bangga', efek: 'sukses', s: { ...dasar, gerbang: salin, posisi: i, keluarDi: i, hasil: keluaran[i] } });
      break;
    }
    langkah.push({ baris: [2 + i * 2], mood: 'mikir', kata: `\`${syarat[i]!.label}\` → \`${suhu} > ${syarat[i]!.label.split('> ')[1]}\` bernilai **false**. Token turun ke gerbang berikutnya.`, s: { ...dasar, gerbang: salin, posisi: i } });
  }
  return {
    id: 'if', nama: 'if / else if / else',
    kode: `let suhu = ${suhu};
let status = if suhu > 35 {
    "panas"
} else if suhu > 25 {
    "hangat"
} else {
    "sejuk"
};`,
    langkah,
  };
}

function skenarioMatch(nilai: number, lengkap: boolean): Skenario<S> {
  const lengan = [
    { label: '90..=100', cek: nilai >= 90 && nilai <= 100, keluar: "'A'" },
    { label: '80..=89', cek: nilai >= 80 && nilai <= 89, keluar: "'B'" },
    { label: '70..=79', cek: nilai >= 70 && nilai <= 79, keluar: "'C'" },
    ...(lengkap ? [{ label: '_', cek: true, keluar: "'D'" }] : []),
  ];
  const kode = `let nilai: u8 = ${nilai};
let huruf = match nilai {
    90..=100 => 'A',
    80..=89 => 'B',
    70..=79 => 'C',${lengkap ? "\n    _ => 'D'," : ''}
};`;
  const dasar: S = { gerbang: lengan.map((x) => ({ label: `${x.label} =>` })), keluaran: lengan.map((x) => x.keluar), posisi: -1, nilai: String(nilai) };
  if (!lengkap) {
    return {
      id: 'tanpa', nama: 'lupa lengan _', kode,
      langkah: [
        { baris: [2], kata: 'Versi ini tidak punya lengan `_`. Bagaimana kalau nilainya 42, atau 250?', mood: 'mikir', s: dasar },
        { baris: [2, 6], siapa: 'cek', vonis: 'tolak', mood: 'kaget', efek: 'tolak', kata: '`match` wajib **exhaustive**: setiap kemungkinan nilai `u8` (0 sampai 255) harus tertangani. Rentang 0..=69 dan 101..=255 tidak punya lengan.', s: { ...dasar, error: { kode: 'E0004', teks: 'non-exhaustive patterns: `0_u8..=69_u8` and `101_u8..=u8::MAX` not covered' } } },
        { baris: [6], siapa: 'cek', mood: 'jelas', kata: 'Tambahkan lengan penampung `_ => ...` di paling akhir. Inilah keunggulan `match`: lupa satu kasus = program tidak lolos compile.', s: dasar },
      ],
    };
  }
  const langkah: Langkah<S>[] = [{ baris: [1], kata: `\`nilai = ${nilai}\` masuk ke \`match\`. Setiap lengan berisi **pattern**; dicoba dari atas ke bawah.`, s: dasar }];
  const g = dasar.gerbang.map((x) => ({ ...x }));
  for (let i = 0; i < lengan.length; i++) {
    g[i] = { ...g[i]!, hasil: lengan[i]!.cek };
    const salin = g.map((x) => ({ ...x }));
    if (lengan[i]!.cek) {
      langkah.push({ baris: [3 + i], efek: 'percik', kata: lengan[i]!.label === '_' ? 'Lengan `_` cocok dengan apa saja. Ia ditaruh **terakhir** sebagai penampung semua sisa.' : `Pattern rentang \`${lengan[i]!.label}\` **cocok**! Lengan pertama yang cocok menang; sisanya dilewati.`, s: { ...dasar, gerbang: salin, posisi: i } });
      langkah.push({ baris: [2], mood: 'bangga', efek: 'sukses', kata: `\`match\` juga expression: \`huruf\` berisi ${lengan[i]!.keluar}. Geser nilai untuk mencoba lengan lain.`, s: { ...dasar, gerbang: salin, posisi: i, keluarDi: i, hasil: lengan[i]!.keluar } });
      break;
    }
    langkah.push({ baris: [3 + i], mood: 'mikir', kata: `\`${nilai}\` tidak berada di rentang \`${lengan[i]!.label}\`. Lanjut ke lengan berikutnya.`, s: { ...dasar, gerbang: salin, posisi: i } });
  }
  return { id: 'match', nama: 'match & pattern', kode, langkah };
}

export default function Kondisi({ skenario }: { skenario?: string }) {
  const [suhu, setSuhu] = useState(31);
  const [nilai, setNilai] = useState(84);
  const daftar = useMemo(() => [skenarioIf(suhu), skenarioMatch(nilai, true), skenarioMatch(nilai, false)], [suhu, nilai]);
  return (
    <PanggungLangkah<S> judul="Persimpangan keputusan: if dan match" skenario={daftar} awal={skenario} kunci={`${suhu}-${nilai}`}
      kontrol={<div className="flex flex-wrap gap-4"><Geser label="suhu" nilai={suhu} min={0} max={45} ubah={setSuhu} /><Geser label="nilai" nilai={nilai} min={0} max={100} ubah={setNilai} /></div>}
      Gambar={({ s }) => <Gambar s={s} judulHasil={s.keluaran.length > 3 || s.keluaran[0]?.startsWith("'") ? 'huruf' : 'status'} />} />
  );
}
