import type { InfoJual } from '../../shared/paket.ts';

export type Peran = 'admin' | 'mentor' | 'pelajar';
export type Pengguna = { id: number; username: string; nama: string; peran: Peran; totp_aktif: number; email?: string | null; organisasi?: string | null; langganan_sampai?: number | null; /** nama pengelola bila sesi dibuka dari Master Admin */ lewat?: string | null };
export type InfoSaya = {
  pengguna: Pengguna | null;
  perluSetup: boolean;
  perluKodeSetup: boolean;
  modePendaftaran: 'undangan' | 'persetujuan' | 'terbuka';
  turnstile: string | null;
  /** kode fitur yang dimatikan dari Master Admin untuk akun ini */
  fiturNonaktif?: string[];
  /** boleh membuka isi Pro */
  akses?: boolean;
  jual?: InfoJual;
  /** pemulihan kata sandi lewat email tersedia */
  lupaSandi?: boolean;
  /** akun ini sudah punya kode pemulihan */
  punyaKode?: boolean;
};
export type Sesi = { id: string; nama?: string; username?: string; perangkat: string; ip: string | null; masuk: string; terakhir_aktif: string; ini: boolean };
