/** Bongkar Kode AI: bentuk data soal (tanpa kunci) dan jawaban dari server. Teks dua bahasa: [Indonesia, English]. */
export type Dua = [string, string];
export type SoalBongkar = { id: string; lang: 'python' | 'sql'; judul: Dua; minta: Dua; data: string; kode: string; keluaran: string };
export type KunciBongkar = { baris: number[]; betul: string; seharusnya: string; sebab: Dua; cek: Dua };
