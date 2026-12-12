import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://caractereinformatif.fr',
  // root of shared dist: must build before sub-sites
  outDir: '../../dist',
  vite: { plugins: [tailwindcss()] },
});
