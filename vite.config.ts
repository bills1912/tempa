import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { padatkan } from './alat/padatkan.ts';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { isiRingkas } from './alat/isi-ringkas.ts';

/** Nomor versi = "version" di ./package.json (satu-satunya tempat mengubah versi). */
const VERSI: string = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version;

export default defineConfig({
  plugins: [isiRingkas(), react(), tailwindcss(), padatkan()],
  define: { __VERSI__: JSON.stringify(VERSI) },
  server: { proxy: { '/api': 'http://localhost:3000' } },
  worker: { format: 'es' },
  build: { chunkSizeWarningLimit: 1200 },
});
