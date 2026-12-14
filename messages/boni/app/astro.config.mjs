import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://caractereinformatif.fr',
  base: '/boni',
  // shared root dist: one folder per sub-site
  outDir: '../../../dist/boni',
  vite: { plugins: [tailwindcss()] },
});
