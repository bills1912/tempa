/**
 * Mengubah pelajaran Python lama (satu pelajaran = beberapa function sekaligus) menjadi format materi + 5 task.
 * Setiap function di ref lama menjadi satu task terpisah (function lain sudah lengkap di starter, function target
 * dikosongkan), lalu pelajaran utuh menjadi task penutup. Test lama dipilah per function.
 */
import type { BlokMateri, Tantangan } from '../kurikulum/tipe.ts';
import { h, langkah, p as paragraf } from './penjelasan/bantu.ts';
import { PENJELASAN } from './penjelasan/index.ts';
import { LINT_PY } from './py-bantu.ts';
import type { MateriMasukan, Task } from './tipe.ts';

type Blok = { nama: string; mulai: number; akhir: number; kelas: boolean };

function blokAtas(src: string): Blok[] {
  const baris = src.split('\n');
  const hasil: Blok[] = [];
  for (let i = 0; i < baris.length; i++) {
    const m = baris[i].match(/^(def|class)\s+(\w+)/);
    if (!m) continue;
    let j = i + 1;
    while (j < baris.length && (baris[j] === '' || /^\s/.test(baris[j]) || /^\)/.test(baris[j]))) j++;
    let akhir = j;
    while (akhir > i + 1 && baris[akhir - 1].trim() === '') akhir--;
    let mulai = i;
    while (mulai > 0 && baris[mulai - 1].startsWith('@')) mulai--;
    hasil.push({ nama: m[2], mulai, akhir, kelas: m[1] === 'class' });
  }
  return hasil;
}

/** Ganti body function/class bernama `nama` dengan `pass` (signature dan docstring dipertahankan). */
export function kosongkan(src: string, nama: string): string {
  const baris = src.split('\n');
  const b = blokAtas(src).find((x) => x.nama === nama);
  if (!b) throw new Error('blok tidak ada: ' + nama);
  let k = b.mulai;
  while (!/:\s*(#.*)?$/.test(baris[k])) k++;
  const kepala = baris.slice(b.mulai, k + 1);
  const isi = baris.slice(k + 1, b.akhir);
  const indent = (isi.find((x) => x.trim()) ?? '    ').match(/^\s*/)![0];
  const doc: string[] = [];
  if (isi[0]?.trim().startsWith('"""')) {
    let d = 0;
    doc.push(isi[0]);
    if (!(isi[0].trim().length > 3 && isi[0].trim().endsWith('"""') && isi[0].trim() !== '"""')) {
      while (++d < isi.length) { doc.push(isi[d]); if (isi[d].includes('"""')) break; }
    }
  }
  return [...baris.slice(0, b.mulai), ...kepala, ...doc, indent + 'pass', ...baris.slice(b.akhir)].join('\n');
}

function pisahTes(tes: string): { awal: string; blok: string[] } {
  const bagian = tes.split(/\n(?=@test\()/);
  const awal = bagian[0].startsWith('@test(') ? '' : bagian.shift()!;
  return { awal, blok: bagian.filter((b) => !/\blint\(\)/.test(b)) };
}

const sebut = (teks: string, nama: string) => new RegExp(`\\b${nama}\\b`).test(teks);

export type OpsiKonversi = { idMateri: string; judul: string; ringkas: string; pengantar?: BlokMateri[]; dari: Tantangan[]; buang?: string[]; tambahan?: Task[]; tugas?: boolean };

/** Satu materi dari satu atau beberapa pelajaran lama. Task = function demi function, lalu pelajaran utuh. */
export function materiDariLama(o: OpsiKonversi): MateriMasukan {
  const task: Task[] = [];
  const materi: BlokMateri[] = [...(o.pengantar ?? [])];
  o.dari.forEach((p) => {
    const x = PENJELASAN[p.id];
    const isi = [...(x?.awal ?? []), ...(p.materi ?? []), ...(x?.akhir ?? [])];
    if (o.dari.length > 1) materi.push(h(p.title));
    materi.push(...isi.filter((b) => !(b.t === 'h' && (b.teks === 'Ringkasan' || b.teks === 'Yang akan kamu kuasai'))));
    const blok = blokAtas(p.ref).filter((b) => !(o.buang ?? []).includes(b.nama));
    const { awal, blok: tesBlok } = pisahTes(p.tests ?? '');
    const panduanLama = x?.panduan ?? p.panduan ?? [];
    const target = blok.filter((b) => !b.nama.startsWith('_'));
    if (target.length > 1) {
      for (const b of target) {
        const tes = tesBlok.filter((t) => sebut(t, b.nama));
        if (!tes.length) continue;
        const starter = target.reduce((s, x) => (x.nama === b.nama ? kosongkan(s, x.nama) : s), p.ref);
        const brief = p.brief.filter((t) => sebut(t, b.nama));
        task.push({
          id: `${p.id}-${b.nama.toLowerCase().replace(/_/g, '-')}`.replace(/^mp-/, 'pyt-'),
          title: `${p.title.split(':')[0]}: ${b.kelas ? 'class' : 'function'} ${b.nama}`,
          minutes: Math.max(6, Math.round(p.minutes / target.length)), kasus: p.kasus,
          brief: [...(brief.length ? brief : [`Lengkapi \`${b.nama}\`.`]), 'Bagian lain kode sudah lengkap; fokus pada bagian yang masih `pass`.'],
          hints: p.hints.filter((t) => sebut(t, b.nama)).length ? p.hints.filter((t) => sebut(t, b.nama)) : p.hints,
          starter: starter.trimEnd() + '\n', ref: p.ref, tests: awal + '\n' + tes.join('\n') + LINT_PY, forbid: p.forbid, pkgs: p.pkgs,
          panduan: [h('Langkah demi langkah'), langkah(`Baca brief dan test untuk \`${b.nama}\`.`, 'Function lain sudah tersedia dan boleh dipakai.', 'Jalankan, baca pesan test yang gagal, perbaiki.')],
        });
      }
    }
    const starterUtuh = target.reduce((s, x) => kosongkan(s, x.nama), p.ref);
    task.push({
      id: p.id.replace(/^mp-/, 'pyt-') + (target.length > 1 ? '-utuh' : ''), title: target.length > 1 ? `${p.title} (lengkap)` : p.title,
      minutes: p.minutes, kasus: p.kasus, brief: p.brief, hints: p.hints, starter: p.starter || starterUtuh, ref: p.ref,
      tests: awal + '\n' + tesBlok.join('\n') + LINT_PY, forbid: p.forbid, pkgs: p.pkgs, panduan: panduanLama.length ? panduanLama : [paragraf('Kerjakan function satu per satu, jalankan test setelah setiap function.')],
    });
  });
  task.push(...(o.tambahan ?? []));
  return { id: o.idMateri, judul: o.judul, ringkas: o.ringkas, ajarkan: ['*'], materi, task };
}

/** Kelompokkan pelajaran lama secara berurutan menjadi materi berisi tepat 5 task. */
export function kelompokLama(awalanId: string, dari: Tantangan[], judul?: Record<number, string>): MateriMasukan[] {
  const calon = dari.map((p) => materiDariLama({ idMateri: '', judul: p.title, ringkas: p.kasus, dari: [p] }));
  const grup: { pel: Tantangan[]; task: Task[]; materi: BlokMateri[] }[] = [];
  let kini: { pel: Tantangan[]; task: Task[]; materi: BlokMateri[] } = { pel: [], task: [], materi: [] };
  calon.forEach((c, i) => {
    kini.pel.push(dari[i]);
    kini.task.push(...c.task);
    if (kini.pel.length > 1 || calon.length > 1) kini.materi.push(h(dari[i].title));
    kini.materi.push(...c.materi);
    if (kini.task.length >= 5) { grup.push(kini); kini = { pel: [], task: [], materi: [] }; }
  });
  if (kini.pel.length) {
    if (kini.task.length < 5 && grup.length) {
      const g = grup[grup.length - 1];
      g.pel.push(...kini.pel); g.task.push(...kini.task); g.materi.push(...kini.materi);
    } else grup.push(kini);
  }
  return grup.map((g, i) => {
    let t = [...g.task];
    while (t.length > 5) {
      const k = t.findIndex((x) => !x.id.endsWith('-utuh') && !g.pel.some((p) => x.id === p.id.replace(/^mp-/, 'pyt-')));
      if (k < 0) throw new Error('tidak bisa memangkas task: ' + g.pel.map((p) => p.id).join(','));
      t.splice(k, 1);
    }
    if (t.length < 5) throw new Error('task kurang dari 5: ' + g.pel.map((p) => p.id).join(','));
    if (g.pel.length === 1) t = t.map((x) => x);
    const nama = judul?.[i] ?? g.pel.map((p) => p.title.split(':')[0]).join(' & ');
    const materi = g.pel.length === 1 ? g.materi.filter((b, k) => !(k === 0 && b.t === 'h')) : g.materi;
    return { id: `${awalanId}-m${i + 1}`, judul: nama, ringkas: g.pel.map((p) => p.title).join('; '), ajarkan: ['*'], materi, task: t };
  });
}
