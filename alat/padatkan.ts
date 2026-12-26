/** Plugin Vite: membuat salinan .br dan .gz di dist, dikirim server lewat opsi `precompressed`. */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import type { Plugin } from 'vite';

export const padatkan = (): Plugin => ({
  name: 'tempa-padatkan', apply: 'build',
  closeBundle() {
    const jalan = (d: string) => {
      for (const n of readdirSync(d)) {
        const f = join(d, n);
        if (statSync(f).isDirectory()) { jalan(f); continue; }
        if (!/\.(js|css|svg|json|webmanifest)$/.test(n) || statSync(f).size < 1024) continue;
        const isi = readFileSync(f);
        writeFileSync(f + '.br', brotliCompressSync(isi, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: isi.length } }));
        writeFileSync(f + '.gz', gzipSync(isi, { level: 9 }));
      }
    };
    jalan('dist');
  },
});
