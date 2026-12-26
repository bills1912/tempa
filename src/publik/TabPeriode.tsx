import { pilih, useBahasa } from '../lib/bahasa';
import { NAMA_PERIODE, PERIODE, hematPersen, type InfoJual, type Periode } from '../../shared/paket.ts';

export function TabPeriode({ nilai, ubah, harga }: { nilai: Periode; ubah: (p: Periode) => void; harga: InfoJual['harga'] }) {
  useBahasa();
  return (
    <div className="tab-periode" role="group" aria-label={pilih('Lama langganan', 'Billing period')}>
      {PERIODE.map((b) => {
        const hemat = Math.min(hematPersen(harga, 'reguler', b), hematPersen(harga, 'pro', b)), nama = pilih(...NAMA_PERIODE[b]);
        return <button key={b} type="button" aria-pressed={nilai === b} onClick={() => ubah(b)}>{nama[0]!.toUpperCase() + nama.slice(1)}{hemat > 0 && <small>{b === 6 ? pilih(`Promo ${hemat}%`, `${hemat}% off`) : pilih(`Hemat ${hemat}%`, `Save ${hemat}%`)}</small>}</button>;
      })}
    </div>
  );
}
