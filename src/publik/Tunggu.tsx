import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../lib/api';
import { pilih, useBahasa } from '../lib/bahasa';
import { Turnstile, type PeganganTurnstile } from '../components/Turnstile';

export function Tunggu({ turnstile, asal }: { turnstile?: string | null; asal: 'depan' | 'bongkar' }) {
  useBahasa();
  const [email, setEmail] = useState(''), [setuju, setSetuju] = useState(false), [token, setToken] = useState(''), [proses, setProses] = useState(false), [galat, setGalat] = useState(''), [beres, setBeres] = useState(false), [fokus, setFokus] = useState(false);
  const ts = useRef<PeganganTurnstile>(null);
  return (
    <div className="tunggu panel">
      <div>
        <h3>{pilih('Ikut daftar tunggu', 'Join the waitlist')}</h3>
        <p>{pilih('Kami kirim satu email saat pendaftaran dibuka, beserta harga perkenalannya. Tidak ada pembayaran sekarang.', 'We send one email when sign-up opens, with the introductory price. There is nothing to pay now.')}</p>
      </div>
      {beres ? <p className="pesan pesan-beres" role="status">{pilih('Tercatat. Sampai ketemu saat bengkelnya dibuka.', 'You are on the list. See you when the workshop opens.')}</p> : (
        <form onFocus={() => setFokus(true)} onSubmit={async (e) => {
          e.preventDefault(); setGalat('');
          if (turnstile && !token) { setGalat(pilih('Tunggu pemeriksaan keamanan selesai.', 'Wait for the security check to finish.')); return; }
          setProses(true);
          try { await api.post('/publik/tunggu', { email, setuju, asal, turnstile: token }); setBeres(true); } catch (x) { setGalat((x as Error).message); ts.current?.reset(); } finally { setProses(false); }
        }}>
          <label htmlFor={`tunggu-${asal}`}><b>Email</b></label>
          <input id={`tunggu-${asal}`} className="isian" type="email" autoComplete="email" required maxLength={160} value={email} onChange={(e) => setEmail(e.target.value)} />
          <label className="setuju"><input type="checkbox" required checked={setuju} onChange={(e) => setSetuju(e.target.checked)} /><span>{pilih('Saya setuju emailku disimpan untuk kabar pembukaan Tempa. Lihat ', 'I agree to my email being stored for news about the Tempa launch. See ')}<Link to="/privasi" style={{ textDecoration: 'underline' }}>{pilih('kebijakan privasi', 'the privacy policy')}</Link>.</span></label>
          {turnstile && fokus && <Turnstile ref={ts} kunciSitus={turnstile} aksi="tunggu" onToken={setToken} />}
          <button className="tmb tmb-biru" disabled={proses}>{pilih('Kabari saya', 'Notify me')}</button>
          {galat && <p className="pesan pesan-galat" role="alert">{galat}</p>}
        </form>
      )}
    </div>
  );
}
