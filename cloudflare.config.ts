import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'contrast-color-tags-astro',
    compatibilityDate: '2026-12-23',
    assets: {
      // サイト内リンクの /luminance をリダイレクトなしで返す
      htmlHandling: 'drop-trailing-slash',
    },
  },
});
