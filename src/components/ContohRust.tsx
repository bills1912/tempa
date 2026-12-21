/** Panel "Jalankan" untuk contoh Rust di materi: contoh dibuka sebagai program utuh, bisa diubah, lalu dijalankan di Rust Playground. */
import { useState } from 'react';
import { Loader2, Play, RotateCcw, Terminal, X } from 'lucide-react';
import { Editor } from './Editor';
import { jalankanContohRust, type HasilJalan } from '../lib/runner';
import { tx } from '../lib/bahasa';

export default function ContohRust({ awal, tutup }: { awal: string; tutup: () => void }) {
  const [kode, setKode] = useState(awal);
  const [hasil, setHasil] = useState<HasilJalan | null>(null);
  const [jalan, setJalan] = useState(false);

  const mulai = async () => {
    if (jalan) return;
    setJalan(true);
    setHasil(null);
    try {
      setHasil(await jalankanContohRust(kode));
    } finally {
      setJalan(false);
    }
  };

  return (
    <div className="mt-2 space-y-2 rounded-2xl border border-stone-200 bg-stone-50 p-2.5">
      <div className="flex flex-wrap items-center gap-2 px-1 text-xs text-stone-600">
        <span className="font-bold text-stone-800">{tx("Coba sendiri")}</span>
        <span>{tx("Ubah kodenya sesukamu, lalu jalankan. Kode dikirim ke play.rust-lang.org; jangan tulis data pribadi.")}</span>
        <span className="ml-auto flex gap-1.5">
          <button type="button" onClick={() => { setKode(awal); setHasil(null); }} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-stone-600 hover:bg-stone-200"><RotateCcw className="size-3.5" />{" "}{tx("Semula")}</button>
          <button type="button" onClick={tutup} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-stone-600 hover:bg-stone-200"><X className="size-3.5" />{" "}{tx("Tutup")}</button>
        </span>
      </div>
      <div style={{ height: Math.min(460, Math.max(150, awal.split('\n').length * 22 + 44)) }}>
        <Editor nilai={kode} ubah={setKode} bahasa="rust" jalankan={mulai} tinggi="h-full" />
      </div>
      <div className="flex items-center gap-2 px-1">
        <button type="button" onClick={mulai} disabled={jalan} className="inline-flex items-center gap-1.5 rounded-xl bg-aksen-600 px-3.5 py-2 text-sm font-bold text-white hover:bg-aksen-700 disabled:opacity-60">
          {jalan ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />} {jalan ? tx("Mengompilasi…") : tx("Jalankan")}
        </button>
        <span className="text-xs text-stone-500">Ctrl/⌘ + Enter</span>
      </div>
      {hasil && (
        <div className="permukaan-gelap overflow-hidden rounded-xl bg-arang-900">
          <div className="flex items-center gap-2 border-b border-white/10 px-3 py-1.5 text-xs font-semibold text-stone-400"><Terminal className="size-3.5" /> Output {typeof hasil.ms === 'number' && <span className="ml-auto font-normal">{(hasil.ms / 1000).toFixed(1)}{" "}{tx("dtk")}</span>}</div>
          <pre className="gulir-gelap max-h-72 overflow-auto whitespace-pre-wrap p-3 font-mono text-xs leading-relaxed">
            {hasil.stdout ? <span className="text-stone-100">{hasil.stdout}</span> : !hasil.error && <span className="text-stone-500">{tx("(program selesai tanpa mencetak apa pun; tambahkan println! untuk melihat nilai)")}</span>}
            {hasil.error && <span className="block text-rose-300">{hasil.stdout ? '\n' : ''}{hasil.error}</span>}
          </pre>
        </div>
      )}
    </div>
  );
}
