import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { pilih, useBahasa } from '../lib/bahasa';
import { Tombol } from './ui';

export function KodePulih({ kode, username, lanjut }: { kode: string; username: string; lanjut: () => void }) {
  useBahasa();
  const [salin, setSalin] = useState(false), [simpan, setSimpan] = useState(false);
  const isi = pilih(`Kode pemulihan Tempa\nUsername: ${username}\nKode: ${kode}\n\nPakai kode ini di ${location.origin}/masuk, menu "Lupa kata sandi?". Kode hanya berlaku sekali.`, `Tempa recovery code\nUsername: ${username}\nCode: ${kode}\n\nUse this code at ${location.origin}/masuk under "Forgot your password?". It works only once.`);
  const unduh = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: 'text/plain' })); a.download = `tempa-kode-pemulihan-${username}.txt`; a.click(); setSimpan(true); };
  return (
    <div translate="no" className="space-y-4">
      <p className="text-sm text-stone-600">{pilih('Simpan kode ini. Kalau lupa kata sandi, kamu membutuhkannya untuk membuat yang baru. Kode tidak akan ditampilkan lagi.', 'Keep this code. If you forget your password, you need it to create a new one. It will not be shown again.')}</p>
      <p className="select-all rounded-2xl border-2 border-dashed border-aksen-300 bg-aksen-50 px-3 py-4 text-center font-mono text-lg font-bold tracking-wide text-stone-900" data-kode>{kode}</p>
      <div className="flex flex-wrap gap-2">
        <Tombol type="button" kecil varian="kedua" ikon={salin ? <Check className="size-4" /> : <Copy className="size-4" />} onClick={async () => { try { await navigator.clipboard.writeText(isi); setSalin(true); setSimpan(true); } catch { /* */ } }}>{salin ? pilih('Tersalin', 'Copied') : pilih('Salin', 'Copy')}</Tombol>
        <Tombol type="button" kecil varian="kedua" ikon={<Download className="size-4" />} onClick={unduh}>{pilih('Unduh', 'Download')}</Tombol>
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm font-semibold text-stone-700"><input type="checkbox" className="size-5 accent-aksen-600" checked={simpan} onChange={(e) => setSimpan(e.target.checked)} />{pilih('Saya sudah menyimpan kodenya', 'I have saved the code')}</label>
      <Tombol type="button" besar className="w-full" disabled={!simpan} onClick={lanjut}>{pilih('Lanjut', 'Continue')}</Tombol>
    </div>
  );
}
