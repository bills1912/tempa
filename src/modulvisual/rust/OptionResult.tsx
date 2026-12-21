/** Visual: Option sebagai kotak hadiah (Some berisi / None kosong) dan Result + operator `?` sebagai lift
 * ekspres yang membawa Err langsung naik ke pemanggil. Masukan bisa dipilih pengguna. */
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, TombolPanggung, type Langkah, type Skenario } from '../Panggung';
import { TerminalMini } from './bersama';

const KOTA = ['Sibolga', 'Medan', 'Gunungsitoli', 'Padangsidimpuan'];
type SO = { jenis: 'option'; cek: number; ketemu?: number; kotak?: 'some' | 'none'; buka?: boolean; lengan?: 'some' | 'none'; keluar: string[] };
type SR = { jenis: 'result'; lantai: number; paket?: { teks: string; jenis: 'ok' | 'err' | 'nilai' }; lift?: boolean; aktif?: number; keluar: string[] };
type S = SO | SR;

function Kado({ isi, terbuka, kosong }: { isi?: string; terbuka?: boolean; kosong?: boolean }) {
  return (
    <g>
      <rect x={-56} y={-20} width={112} height={78} rx={8} fill={kosong ? '#334155' : '#be185d'} />
      <rect x={-8} y={-20} width={16} height={78} fill={kosong ? '#64748b' : '#fbcfe8'} />
      <motion.g initial={false} animate={terbuka ? { y: -54, rotate: -18, x: -30 } : { y: 0, rotate: 0, x: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 12 }}>
        <rect x={-62} y={-40} width={124} height={24} rx={6} fill={kosong ? '#475569' : '#db2777'} />
        <rect x={-8} y={-40} width={16} height={24} fill={kosong ? '#64748b' : '#fbcfe8'} />
        {!kosong && <path d="M0 -40 C-20 -64 -36 -44 0 -40 C36 -44 20 -64 0 -40" fill="#fbcfe8" />}
      </motion.g>
      <AnimatePresence>
        {terbuka && (isi ? (
          <motion.g initial={{ y: 0, opacity: 0, scale: 0.4 }} animate={{ y: -78, opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 140, damping: 10 }}>
            <circle r={30} fill="#ffd08a" stroke="#fff" strokeWidth={3} />
            <text textAnchor="middle" y={7} fontSize={20} fontWeight={900} fill="#2a1a0c" fontFamily="ui-monospace,monospace">{isi}</text>
          </motion.g>
        ) : (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.6] }} exit={{ opacity: 0 }}>
            {[0, 1, 2, 3].map((k) => <motion.circle key={k} cx={-20 + k * 14} cy={-30} r={5} fill="#94a3b8" animate={{ y: [-10, -60], opacity: [0.8, 0] }} transition={{ duration: 1.4, repeat: Infinity, delay: k * 0.2 }} />)}
          </motion.g>
        ))}
      </AnimatePresence>
    </g>
  );
}

function GambarOption({ s }: { s: SO }) {
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <text x={40} y={50} fill="var(--a-300)" fontSize={13} fontWeight={900} fontFamily="ui-monospace,monospace">daftar: [&amp;str; 4]</text>
      {KOTA.map((k, i) => (
        <g key={k} transform={`translate(40 ${70 + i * 58})`}>
          <rect width={240} height={46} rx={12} fill={s.ketemu === i ? '#14532d' : s.cek === i ? '#3b2a0c' : '#1b2040'} stroke={s.ketemu === i ? '#4ade80' : s.cek === i ? '#fbbf24' : '#ffffff22'} strokeWidth={s.cek === i || s.ketemu === i ? 2.5 : 1} />
          <text x={14} y={29} fill="#94a3b8" fontSize={12} fontFamily="ui-monospace,monospace">[{i}]</text>
          <text x={52} y={29} fill="#f1f5f9" fontSize={15} fontWeight={700}>{k}</text>
        </g>
      ))}
      {s.cek >= 0 && s.cek < KOTA.length && <motion.g initial={false} animate={{ y: 70 + s.cek * 58 + 23 }}><path d="M290 0 L310 -10 L310 10 Z" fill="#fbbf24" /></motion.g>}
      <g transform="translate(470 250)">
        {s.kotak && <Kado isi={s.kotak === 'some' ? String(s.ketemu) : undefined} terbuka={s.buka} kosong={s.kotak === 'none'} />}
      </g>
      {s.kotak && <text x={470} y={350} textAnchor="middle" fill={s.kotak === 'some' ? '#f9a8d4' : '#94a3b8'} fontSize={16} fontWeight={900} fontFamily="ui-monospace,monospace">{s.kotak === 'some' ? `Some(${s.ketemu})` : 'None'}</text>}
      <g transform="translate(600 60)">
        <text fill="#94a3b8" fontSize={12} fontFamily="ui-monospace,monospace">match hasil {'{'}</text>
        {(['some', 'none'] as const).map((l, i) => (
          <g key={l} transform={`translate(0 ${14 + i * 44})`}>
            <rect width={180} height={34} rx={10} fill={s.lengan === l ? '#3b2a0c' : '#ffffff06'} stroke={s.lengan === l ? '#fbbf24' : '#ffffff1a'} strokeWidth={s.lengan === l ? 2.5 : 1} />
            <text x={10} y={22} fill="#e2e8f0" fontSize={12} fontFamily="ui-monospace,monospace">{l === 'some' ? 'Some(i) => …' : 'None => …'}</text>
          </g>
        ))}
      </g>
      <foreignObject x={600} y={170} width={180} height={90}><TerminalMini baris={s.keluar} /></foreignObject>
    </svg>
  );
}

const LANTAI = ['fn main', 'fn daftar(teks)', 'fn parse_umur(teks)'];
function GambarResult({ s }: { s: SR }) {
  const yL = (i: number) => 40 + i * 120;
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      {/* poros lift */}
      <rect x={560} y={30} width={90} height={380} rx={14} fill="#0b0e1c" stroke="#ffffff22" />
      <text x={605} y={24} textAnchor="middle" fill="#fda4af" fontSize={11} fontWeight={900}>LIFT ? (Err)</text>
      <motion.g initial={false} animate={{ y: yL(s.lift ? 0 : s.lantai) + 20 }} transition={{ type: 'spring', stiffness: 70, damping: 14 }}>
        <rect x={566} y={0} width={78} height={70} rx={10} fill={s.lift ? '#7f1d1d' : '#1e293b'} stroke={s.lift ? '#f43f5e' : '#475569'} strokeWidth={2} />
        <text x={605} y={40} textAnchor="middle" fill="#fecdd3" fontSize={22} fontWeight={900}>?</text>
      </motion.g>
      {LANTAI.map((n, i) => (
        <g key={n}>
          <rect x={40} y={yL(i)} width={500} height={100} rx={16} fill={s.aktif === i ? '#1d2445' : '#13172b'} stroke={s.aktif === i ? 'var(--a-300)' : '#ffffff1a'} strokeWidth={s.aktif === i ? 2.5 : 1} />
          <text x={58} y={yL(i) + 30} fill="#cbd5e1" fontSize={14} fontWeight={800} fontFamily="ui-monospace,monospace">{n}</text>
          <text x={58} y={yL(i) + 52} fill="#64748b" fontSize={11} fontFamily="ui-monospace,monospace">{i === 0 ? 'match daftar(input) { … }' : i === 1 ? 'let umur = parse_umur(teks)?;' : 'teks.trim().parse::<u8>().map_err(…)?'}</text>
        </g>
      ))}
      <AnimatePresence>
        {s.paket && (
          <motion.g key={s.paket.teks + s.paket.jenis} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1, x: s.lift ? 605 : 400, y: s.lift ? yL(0) + 55 : yL(s.lantai) + 60 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 14 }}>
            <rect x={-80} y={-22} width={160} height={44} rx={12} fill={s.paket.jenis === 'ok' ? '#14532d' : s.paket.jenis === 'err' ? '#7f1d1d' : '#3b2a0c'} stroke={s.paket.jenis === 'ok' ? '#4ade80' : s.paket.jenis === 'err' ? '#f43f5e' : '#fbbf24'} strokeWidth={2.5} />
            <text textAnchor="middle" y={6} fill="#fff" fontSize={13} fontWeight={800} fontFamily="ui-monospace,monospace">{s.paket.teks}</text>
          </motion.g>
        )}
      </AnimatePresence>
      <foreignObject x={300} y={392} width={250} height={56}><TerminalMini baris={s.keluar.slice(-1)} /></foreignObject>
    </svg>
  );
}

function Gambar({ s }: { s: S }) {
  return s.jenis === 'option' ? <GambarOption s={s} /> : <GambarResult s={s} />;
}

function skOption(cari: string): Skenario<S> {
  const i = KOTA.indexOf(cari);
  const L: Langkah<S>[] = [{ baris: [1], kata: `Kita mencari \`"${cari}"\`. Hasilnya **mungkin ada, mungkin tidak**: type yang jujur untuk itu adalah \`Option<usize>\`, bukan angka ajaib seperti -1.`, s: { jenis: 'option', cek: -1, keluar: [] } }];
  const batas = i >= 0 ? i : KOTA.length - 1;
  for (let k = 0; k <= batas; k++) L.push({ baris: [2, 3], mood: 'mikir', kata: KOTA[k] === cari ? `\`${KOTA[k]}\` cocok di index ${k}!` : `\`${KOTA[k]}\` bukan yang dicari, lanjut.`, s: { jenis: 'option', cek: k, ketemu: KOTA[k] === cari ? k : undefined, keluar: [] } });
  if (i >= 0) {
    L.push({ baris: [3], kata: `\`return Some(${i})\`: nilainya dibungkus dalam kotak hadiah \`Some\`. Pemanggil **tidak bisa** memakai angkanya tanpa membuka kotak.`, mood: 'senang', efek: 'percik', s: { jenis: 'option', cek: i, ketemu: i, kotak: 'some', keluar: [] } });
    L.push({ baris: [9, 10], kata: '`match` membuka kotak: lengan `Some(i)` cocok dan `i` langsung berisi isinya.', mood: 'bangga', efek: 'sukses', s: { jenis: 'option', cek: i, ketemu: i, kotak: 'some', buka: true, lengan: 'some', keluar: [`ada di index ${i}`] } });
  } else {
    L.push({ baris: [6], kata: 'Semua sudah dicek, tidak ada yang cocok: function mengembalikan `None`, kotak kosong.', mood: 'sedih', efek: 'percik', s: { jenis: 'option', cek: KOTA.length, kotak: 'none', keluar: [] } });
    L.push({ baris: [11], kata: '`match` **memaksa** kita menangani lengan `None`. Di bahasa lain, lupa mengecek null adalah bug klasik; di Rust tidak bisa lolos compile.', mood: 'jelas', s: { jenis: 'option', cek: KOTA.length, kotak: 'none', buka: true, lengan: 'none', keluar: ['tidak ditemukan'] } });
  }
  L.push({ baris: [13], kata: 'Jalan pintas: `cari(..).unwrap_or(0)` memberi isi kotak atau nilai cadangan. Hindari `unwrap()` di kode sungguhan, karena kotak kosong membuatnya panic.', mood: 'jelas', s: { ...(L[L.length - 1]!.s as SO) } });
  return { id: 'option', nama: 'Option: Some / None', kode: `fn cari(daftar: &[&str], nama: &str) -> Option<usize> {
    for (i, kota) in daftar.iter().enumerate() {
        if *kota == nama { return Some(i); }
    }

    None
}

match cari(&daftar, "${cari}") {
    Some(i) => println!("ada di index {i}"),
    None => println!("tidak ditemukan"),
}
let i = cari(&daftar, "${cari}").unwrap_or(0);`, langkah: L };
}

function skTanya(teks: string): Skenario<S> {
  const n = Number(teks);
  const gagalParse = !/^-?\d+$/.test(teks);
  const negatif = !gagalParse && n < 0;
  const dasar: SR = { jenis: 'result', lantai: 0, keluar: [] };
  const L: Langkah<S>[] = [
    { baris: [12], kata: `\`main\` memanggil \`daftar("${teks}")\`.`, s: { ...dasar, aktif: 0, paket: { teks: `"${teks}"`, jenis: 'nilai' } } },
    { baris: [7], kata: '`daftar` memanggil `parse_umur(teks)?` dan turun satu lantai.', s: { ...dasar, lantai: 1, aktif: 1, paket: { teks: `"${teks}"`, jenis: 'nilai' } } },
    { baris: [2], kata: '`parse::<u8>()` mencoba mengubah teks menjadi angka 0 sampai 255. Hasilnya `Result`: `Ok(angka)` atau `Err(alasan)`.', mood: 'mikir', s: { ...dasar, lantai: 2, aktif: 2, paket: { teks: `"${teks}"`, jenis: 'nilai' } } },
  ];
  if (gagalParse || negatif) {
    const alasan = 'bukan angka';
    L.push({ baris: [2], kata: `\`"${teks}"\` tidak bisa menjadi \`u8\`${negatif ? ' (u8 tidak punya angka negatif)' : ''}. \`map_err\` mengganti error teknisnya dengan pesan yang jelas: \`Err("${alasan}")\`.`, mood: 'kaget', efek: 'tolak', s: { ...dasar, lantai: 2, aktif: 2, paket: { teks: `Err("${alasan}")`, jenis: 'err' } } });
    L.push({ baris: [2, 7], kata: '`?` melihat `Err`: **langsung return** dari function, naik lift ekspres. Baris-baris setelahnya di `parse_umur` dan `daftar` tidak dijalankan sama sekali.', mood: 'kaget', efek: 'percik', s: { ...dasar, lantai: 0, aktif: 0, lift: true, paket: { teks: `Err("${alasan}")`, jenis: 'err' } } });
    L.push({ baris: [13, 15], kata: 'Akhirnya `main` yang memutuskan: lengan `Err(e)` mencetak pesan. Satu tanda tanya menggantikan berlapis-lapis `match` untuk meneruskan error.', mood: 'jelas', s: { ...dasar, lantai: 0, aktif: 0, lift: true, paket: { teks: `Err("${alasan}")`, jenis: 'err' }, keluar: [`gagal: ${alasan}`] } });
  } else {
    L.push({ baris: [2], kata: `Berhasil: \`Ok(${n})\`. \`?\` membuka \`Ok\` dan menyerahkan ${n} ke variable, eksekusi lanjut biasa.`, mood: 'senang', efek: 'percik', s: { ...dasar, lantai: 2, aktif: 2, paket: { teks: `Ok(${n})`, jenis: 'ok' } } });
    L.push({ baris: [3, 7, 8], kata: `\`parse_umur\` mengembalikan \`Ok(${n})\`, \`?\` di \`daftar\` membukanya lagi, lalu \`daftar\` membungkus hasil akhirnya.`, s: { ...dasar, lantai: 1, aktif: 1, paket: { teks: `Ok(${n})`, jenis: 'ok' } } });
    L.push({ baris: [13, 14], kata: 'Kembali di `main`, lengan `Ok(u)` yang berjalan. Coba pilih masukan "abc" untuk melihat lift ekspres `?` bekerja.', mood: 'bangga', efek: 'sukses', s: { ...dasar, lantai: 0, aktif: 0, paket: { teks: `Ok(${n})`, jenis: 'ok' }, keluar: [`terdaftar, umur ${n}`] } });
  }
  return { id: 'tanya', nama: 'Result & operator ?', kode: `fn parse_umur(teks: &str) -> Result<u8, String> {
    let n = teks.trim().parse::<u8>().map_err(|_| "bukan angka".to_string())?;
    Ok(n)
}

fn daftar(teks: &str) -> Result<u8, String> {
    let umur = parse_umur(teks)?;
    Ok(umur)
}

fn main() {
    let hasil = daftar("${teks}");
    match hasil {
        Ok(u) => println!("terdaftar, umur {u}"),
        Err(e) => println!("gagal: {e}"),
    }
}`, langkah: L };
}

export default function OptionResult({ skenario }: { skenario?: string }) {
  const [kota, setKota] = useState('Medan');
  const [teks, setTeks] = useState('21');
  const daftar = useMemo(() => [skOption(kota), skTanya(teks)], [kota, teks]);
  return (
    <PanggungLangkah<S> judul="Option & Result: nilai yang jujur tentang kemungkinan gagal" skenario={daftar} awal={skenario} kunci={`${kota}-${teks}`} Gambar={Gambar}
      kontrol={
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-400">
          <span className="font-bold">cari:</span>{[...KOTA.slice(0, 2), 'Bogor'].map((k) => <TombolPanggung key={k} aktif={k === kota} onClick={() => setKota(k)}>{k}</TombolPanggung>)}
          <span className="ml-2 font-bold">umur:</span>{['21', 'abc', '-5'].map((k) => <TombolPanggung key={k} aktif={k === teks} onClick={() => setTeks(k)}>"{k}"</TombolPanggung>)}
        </div>
      } />
  );
}
