import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  base: process.env.MANY_DOORS_BASE || '/',
  publicDir: './.astro-pilot-static',
  outDir: './dist-astro',
  build: { format: 'directory' },
  server: { host: '127.0.0.1', port: 8000 },
});
