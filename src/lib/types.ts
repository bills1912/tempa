export type Peran = 'admin' | 'mentor' | 'pelajar';
export type Pengguna = { id: number; username: string; nama: string; peran: Peran; totp_aktif: number };
export type InfoSaya = {
  pengguna: Pengguna | null;
  perluSetup: boolean;
  perluKodeSetup: boolean;
  modePendaftaran: 'undangan' | 'persetujuan' | 'terbuka';
  turnstile: string | null;
};
export type Sesi = { id: string; nama?: string; username?: string; perangkat: string; ip: string | null; masuk: string; terakhir_aktif: string; ini: boolean };
