import type { Langkah, Skenario } from '../../Panggung';

export const REQ = ['GET /api/kapal/7', 'GET /api/kapal', 'POST /api/kapal', 'GET /api/ikan'] as const;
export type Req = (typeof REQ)[number];

export const LENGAN = ['("GET", ["api", "kapal"]) =>', '("GET", ["api", "kapal", id]) =>', '("POST", ["api", "kapal"]) =>', '_ => 404'];
export type S = { di: number; kembali?: boolean; paket: string; lengan?: number; cocok?: number; tabel?: string[]; status?: number };

export function sk(req: Req): Skenario<S> {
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
