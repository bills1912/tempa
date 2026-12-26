import { useEffect } from 'react';
import { useBahasa } from './lib/bahasa';
import { segarkanDom, terapkanBahasaDom } from './lib/terjemahDom';
import { muatJudulEnglish, useStatusTerjemah } from './lib/terjemahKonten';

export function LapisanBahasa() {
  const bahasa = useBahasa();
  const { tahap, versi } = useStatusTerjemah();
  useEffect(() => { terapkanBahasaDom(bahasa); if (bahasa === 'en') void muatJudulEnglish(); }, [bahasa]);
  useEffect(() => { if (tahap === 'siap') segarkanDom(); }, [tahap]);
  useEffect(() => { if (versi) segarkanDom(); }, [versi]);
  return null;
}
