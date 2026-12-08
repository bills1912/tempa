export type Peran = 'admin' | 'mentor' | 'pelajar';
export type Pengguna = { id: number; username: string; nama: string; peran: Peran; totp_aktif: number; /** nama pengelola bila sesi dibuka dari Master Admin */ lewat?: string | null };
export type InfoSaya = {
  pengguna: Pengguna | null;
  perluSetup: boolean;
  perluKodeSetup: boolean;
  modePendaftaran: 'undangan' | 'persetujuan' | 'terbuka';
  turnstile: string | null;
  /** kode fitur yang dimatikan dari Master Admin untuk akun ini */
  fiturNonaktif?: string[];
};
export type Sesi = { id: string; nama?: string; username?: string; perangkat: string; ip: string | null; masuk: string; terakhir_aktif: string; ini: boolean };
