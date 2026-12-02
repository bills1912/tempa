/** Panel data graf untuk tantangan SPARQL: visual simpul-panah atau teks Turtle sumbernya. */
import { useMemo, useState } from 'react';
import { Network } from 'lucide-react';
import { GrafRDF } from '../akademi/Graf';
import { grafLatihan } from '../../shared/akademi/cek.ts';
import { cx } from './ui';

export function DataGraf({ ttl, inferensi }: { ttl: string; inferensi?: boolean }) {
  const [tampil, setTampil] = useState<'graf' | 'turtle'>('graf');
  const graf = useMemo(() => { try { return grafLatihan(ttl, inferensi); } catch { return null; } }, [ttl, inferensi]);
  const banyak = (graf?.triples.length ?? 0) > 90;
  return (
    <div className="kartu p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Network className="size-4 text-aksen-600" />
        <span className="text-sm font-bold text-stone-800">Data graf</span>
        <span className="text-xs text-stone-400 angka">{graf?.triples.length ?? 0} triple{inferensi ? ' (termasuk hasil inferensi RDFS)' : ''}</span>
        <div className="ml-auto flex rounded-xl bg-stone-100 p-0.5 text-xs font-bold">
          {(['graf', 'turtle'] as const).map((t) => (
            <button key={t} onClick={() => setTampil(t)} className={cx('rounded-lg px-3 py-1', tampil === t ? 'bg-permukaan text-stone-900 shadow-sm' : 'text-stone-500')}>{t === 'graf' ? 'Visual' : 'Turtle'}</button>
          ))}
        </div>
      </div>
      {tampil === 'graf' && graf
        ? <div className="flex h-[340px] flex-col">{banyak && <p className="mb-2 text-xs text-amber-700">Graf cukup besar — gunakan zoom & geser, atau lihat tab Turtle.</p>}<GrafRDF triples={graf.triples} prefiks={graf.prefiks} className="min-h-0 flex-1" /></div>
        : <pre className="permukaan-gelap gulir-gelap max-h-[340px] overflow-auto rounded-xl bg-arang-900 p-3 font-mono text-[12px] leading-relaxed text-stone-200">{ttl.trim()}</pre>}
    </div>
  );
}
