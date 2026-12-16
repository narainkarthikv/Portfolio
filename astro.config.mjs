// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import astroIcon from 'astro-icon';
import mdx from '@astrojs/mdx';
import playformCompress from '@playform/compress';
import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  build: { inlineStylesheets: 'always' },
  output: 'static',
  integrations: [
    tailwind(),
    react(),
    mdx(),
    astroIcon({
      include: {
        mdi: ['*'],
        ri: ['*'],
        'simple-icons': ['*'],
      },
    }),
    playformCompress({
      CSS: false,
      Image: false,
      Action: {
        Passed: async () => true, // https://github.com/PlayForm/Compress/issues/376
      },
    }),
  ],
  outDir: 'dist',
  site: 'https://narainkarthikv.com',
});
