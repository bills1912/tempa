import type { Langkah, Skenario } from '../../Panggung';

export const KOTA = ['Sibolga', 'Medan', 'Gunungsitoli', 'Padangsidimpuan'];
type SO = { jenis: 'option'; cek: number; ketemu?: number; kotak?: 'some' | 'none'; buka?: boolean; lengan?: 'some' | 'none'; keluar: string[] };
type SR = { jenis: 'result'; lantai: number; paket?: { teks: string; jenis: 'ok' | 'err' | 'nilai' }; lift?: boolean; aktif?: number; keluar: string[] };
export type S = SO | SR;

export const LANTAI = ['fn main', 'fn daftar(teks)', 'fn parse_umur(teks)'];

export function skOption(cari: string): Skenario<S> {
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

export function skTanya(teks: string): Skenario<S> {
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
