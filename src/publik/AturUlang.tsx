import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../lib/api';
import { pilih, useBahasa } from '../lib/bahasa';
import { Publik } from './Publik';

export function AturUlang() {
  useBahasa();
  const [token] = useState(() => { const t = location.hash.slice(1); history.replaceState(null, '', location.pathname); return t; });
  const [sandi, setSandi] = useState(''), [galat, setGalat] = useState(''), [beres, setBeres] = useState(false), [proses, setProses] = useState(false);
  const JUDUL = pilih('Buat kata sandi baru', 'Create a new password');
  return (
    <Publik judul={JUDUL}>
      <div className="dok"><h1>{JUDUL}</h1>
        {beres ? <p className="pesan pesan-beres" role="status">{pilih('Kata sandi diganti dan semua perangkat dikeluarkan. ', 'Password changed and all devices signed out. ')}<Link to="/masuk">{pilih('Masuk', 'Sign in')}</Link></p>
          : token.length < 20 ? <p>{pilih('Tautan ini tidak lengkap. Minta tautan baru dari halaman masuk.', 'This link is incomplete. Request a new one from the sign-in page.')}</p> : (
            <form style={{ maxWidth: 420 }} onSubmit={async (e) => { e.preventDefault(); setProses(true); setGalat(''); try { await api.post('/auth/atur-ulang', { token, sandi }); setBeres(true); } catch (x) { setGalat((x as Error).message); } finally { setProses(false); } }}>
              <p><label htmlFor="sandi-baru"><b>{pilih('Kata sandi baru', 'New password')}</b></label></p>
              <input id="sandi-baru" className="isian" type="password" autoComplete="new-password" required minLength={8} maxLength={128} value={sandi} onChange={(e) => setSandi(e.target.value)} />
              <p><button className="tmb tmb-biru" disabled={proses}>{pilih('Simpan', 'Save')}</button></p>
              {galat && <p className="pesan pesan-galat" role="alert">{galat}</p>}
            </form>
          )}
      </div>
    </Publik>
  );
}
