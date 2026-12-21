/** Visual: perjalanan request HTTP di server Rust — byte dari TcpStream, parsing request line, routing dengan
 * slice pattern di `match`, handler, serialisasi serde_json, lalu response kembali ke browser. */
import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PanggungLangkah, TombolPanggung, type Langkah, type Skenario } from '../Panggung';

const REQ = ['GET /api/kapal/7', 'GET /api/kapal', 'POST /api/kapal', 'GET /api/ikan'] as const;
type Req = (typeof REQ)[number];
const NODE = [{ id: 'browser', label: 'Browser', x: 70 }, { id: 'tcp', label: 'TcpStream', x: 210 }, { id: 'parse', label: 'parse', x: 350 }, { id: 'router', label: 'match route', x: 490 }, { id: 'handler', label: 'handler', x: 630 }] as const;
const LENGAN = ['("GET", ["api", "kapal"]) =>', '("GET", ["api", "kapal", id]) =>', '("POST", ["api", "kapal"]) =>', '_ => 404'];
type S = { di: number; kembali?: boolean; paket: string; lengan?: number; cocok?: number; tabel?: string[]; status?: number };

function Gambar({ s }: { s: S }) {
  const x = NODE[s.di]!.x;
  return (
    <svg viewBox="0 0 800 450" className="size-full">
      <path d={`M70 110 H630`} stroke="#2b3157" strokeWidth={10} strokeLinecap="round" />
      <motion.path d={`M70 110 H630`} stroke={s.kembali ? (s.status && s.status >= 400 ? '#f43f5e' : '#4ade80') : '#38bdf8'} strokeWidth={3} strokeDasharray="10 12" animate={{ strokeDashoffset: s.kembali ? [0, 44] : [0, -44] }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
      {NODE.map((n, i) => (
        <g key={n.id} transform={`translate(${n.x} 110)`}>
          {i === s.di && <motion.circle r={34} fill="none" stroke="var(--a-300)" strokeWidth={2} animate={{ r: [34, 52], opacity: [0.7, 0] }} transition={{ duration: 1.4, repeat: Infinity }} />}
          <circle r={34} fill={i === s.di ? '#1d2445' : '#13172b'} stroke={i === s.di ? 'var(--a-300)' : '#ffffff33'} strokeWidth={i === s.di ? 3 : 1.5} />
          <text textAnchor="middle" y={5} fontSize={20}>{['🌐', '🔌', '✂️', '🧭', '⚙️'][i]}</text>
          <text textAnchor="middle" y={56} fill="#cbd5e1" fontSize={11} fontWeight={800} fontFamily="ui-monospace,monospace">{n.label}</text>
        </g>
      ))}
      <motion.g initial={false} animate={{ x, y: 46 }} transition={{ duration: 1.1, ease: [0.45, 0, 0.25, 1] }}>
        <motion.circle cy={64} r={7} fill={s.kembali ? '#4ade80' : '#38bdf8'} animate={{ opacity: [1, 0.4, 1], r: [6, 9, 6] }} transition={{ duration: 0.8, repeat: Infinity }} />
        <rect x={-62} y={-20} width={124} height={30} rx={8} fill={s.kembali ? (s.status && s.status >= 400 ? '#7f1d1d' : '#14532d') : '#0e3a52'} stroke="#fff" strokeOpacity={0.3} />
        <text textAnchor="middle" y={0} fill="#fff" fontSize={10.5} fontWeight={800} fontFamily="ui-monospace,monospace">{s.kembali ? `HTTP ${s.status}` : 'request'}</text>
      </motion.g>
      {/* isi paket */}
      <AnimatePresence mode="wait">
        <motion.foreignObject key={s.paket} x={30} y={190} width={420} height={240} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <pre translate="no" className="notranslate h-full overflow-hidden whitespace-pre-wrap rounded-2xl bg-black/60 p-3 font-mono text-[11.5px] leading-relaxed text-sky-100 ring-1 ring-white/10">{s.paket}</pre>
        </motion.foreignObject>
      </AnimatePresence>
      {/* router */}
      <g transform="translate(470 190)">
        <text fill="#94a3b8" fontSize={11} fontFamily="ui-monospace,monospace">match (metode, segmen.as_slice()) {'{'}</text>
        {LENGAN.map((l, i) => (
          <g key={i} transform={`translate(0 ${12 + i * 44})`}>
            <rect width={310} height={36} rx={10} fill={s.cocok === i ? '#14532d' : s.lengan === i ? '#3b2a0c' : '#ffffff06'} stroke={s.cocok === i ? '#4ade80' : s.lengan === i ? '#fbbf24' : '#ffffff1a'} strokeWidth={s.cocok === i || s.lengan === i ? 2.5 : 1} />
            <text x={10} y={23} fill="#e2e8f0" fontSize={11.5} fontFamily="ui-monospace,monospace">{l}</text>
            {s.lengan !== undefined && i < (s.cocok ?? s.lengan) && <text x={296} y={23} textAnchor="end" fill="#f87171" fontSize={13}>✕</text>}
          </g>
        ))}
      </g>
    </svg>
  );
}

function sk(req: Req): Skenario<S> {
  const [metode, path] = req.split(' ') as [string, string];
  const seg = path.split('/').filter(Boolean);
  const cocok = metode === 'GET' && seg.length === 2 && seg[0] === 'api' && seg[1] === 'kapal' ? 0 : metode === 'GET' && seg.length === 3 && seg[1] === 'kapal' ? 1 : metode === 'POST' && seg.join('/') === 'api/kapal' ? 2 : 3;
  const mentah = `${metode} ${path} HTTP/1.1\r\nHost: tempa.local\r\n${metode === 'POST' ? 'Content-Type: application/json\r\n\r\n{"nama":"Bahari","panjang":32}' : '\r\n'}`;
  const body = cocok === 0 ? '[{"id":7,"nama":"Sinar","panjang":40}]' : cocok === 1 ? '{"id":7,"nama":"Sinar","panjang":40}' : cocok === 2 ? '{"id":8,"nama":"Bahari","panjang":32}' : '{"error":"tidak ditemukan"}';
  const status = cocok === 2 ? 201 : cocok === 3 ? 404 : 200;
  const L: Langkah<S>[] = [
    { baris: [1], kata: `Browser mengirim \`${req}\`. Di kabel, request hanyalah **teks byte** dengan baris diakhiri \`\\r\\n\`.`, s: { di: 0, paket: mentah } },
    { baris: [2], kata: '`TcpStream` menerima byte mentah dan kita membacanya ke buffer, lalu ke `String`.', mood: 'jelas', s: { di: 1, paket: `let mut buf = [0u8; 1024];\nstream.read(&mut buf)?;\n\n${mentah.replace(/\r\n/g, '⏎\n')}` } },
    { baris: [3, 4], kata: `Baris pertama dipotong dengan \`split_whitespace()\`: metode \`${metode}\`, path \`${path}\`. Path dipecah per \`/\` menjadi slice \`${JSON.stringify(seg)}\`.`, mood: 'mikir', efek: 'percik', s: { di: 2, paket: `metode = "${metode}"\npath   = "${path}"\nsegmen = vec!${JSON.stringify(seg)}` } },
  ];
  for (let i = 0; i <= cocok; i++) {
    const ok = i === cocok;
    L.push({ baris: [6 + i], kata: ok ? (cocok === 3 ? 'Tidak ada pola yang cocok, lengan `_` menangkapnya: **404 Not Found**.' : `Slice pattern \`${LENGAN[i]!.replace(' =>', '')}\` cocok!${cocok === 1 ? ' Segmen ketiga langsung terikat ke variable `id` = "7".' : ''}`) : `Pola \`${LENGAN[i]!.replace(' =>', '')}\` tidak cocok (metode atau jumlah segmen berbeda).`, mood: ok ? (cocok === 3 ? 'sedih' : 'senang') : 'mikir', efek: ok ? 'percik' : undefined, s: { di: 3, paket: `segmen = vec!${JSON.stringify(seg)}`, lengan: i, cocok: ok ? i : undefined } });
  }
  if (cocok !== 3) L.push({ baris: [6 + cocok], kata: cocok === 2 ? 'Handler `buat_kapal` mem-parse body JSON dengan `serde_json::from_str::<KapalBaru>`, menyimpan ke state bersama (`Arc<Mutex<Vec<Kapal>>>`), lalu membalas.' : 'Handler mengambil data kapal dari state bersama, lalu `serde_json::to_string(&kapal)` mengubah struct menjadi JSON berkat `#[derive(Serialize)]`.', mood: 'jelas', s: { di: 4, paket: `#[derive(Serialize)]\nstruct Kapal { id: u32, nama: String, panjang: u32 }\n\nserde_json::to_string(&kapal)?\n→ ${body}`, cocok } });
  L.push({ baris: [11], kata: `Response dirakit: status line, header \`Content-Length\` (jumlah **byte** body), baris kosong, lalu body. Dikirim balik ke browser: HTTP ${status}.`, mood: status < 400 ? 'bangga' : 'jelas', efek: status < 400 ? 'sukses' : 'percik', s: { di: 0, kembali: true, status, cocok, paket: `HTTP/1.1 ${status} ${status === 200 ? 'OK' : status === 201 ? 'Created' : 'Not Found'}\r\nContent-Type: application/json\r\nContent-Length: ${new TextEncoder().encode(body).length}\r\n\r\n${body}`.replace(/\r\n/g, '⏎\n') } });
  return { id: 'web', nama: req, kode: `fn tangani(mut stream: TcpStream, data: &Arc<Mutex<Vec<Kapal>>>) -> io::Result<()> {
    let teks = baca_request(&mut stream)?;
    let (metode, path) = baris_pertama(&teks);
    let segmen: Vec<&str> = path.split('/').filter(|s| !s.is_empty()).collect();
    let (status, body) = match (metode, segmen.as_slice()) {
        ("GET", ["api", "kapal"]) => daftar_kapal(data),
        ("GET", ["api", "kapal", id]) => satu_kapal(data, id),
        ("POST", ["api", "kapal"]) => buat_kapal(data, &teks),
        _ => (404, r#"{"error":"tidak ditemukan"}"#.to_string()),
    };
    kirim(&mut stream, status, &body)
}`, langkah: L };
}

export default function Web() {
  const [req, setReq] = useState<Req>('GET /api/kapal/7');
  const daftar = useMemo(() => [sk(req)], [req]);
  return (
    <PanggungLangkah<S> judul="Perjalanan satu request HTTP di server Rust" skenario={daftar} kunci={req} Gambar={Gambar}
      kontrol={<div className="flex flex-wrap items-center gap-2 text-xs"><span className="font-bold text-stone-400">request:</span>{REQ.map((r) => <TombolPanggung key={r} aktif={r === req} onClick={() => setReq(r)}><span translate="no">{r}</span></TombolPanggung>)}</div>} />
  );
}
