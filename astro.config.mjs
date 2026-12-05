// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages serves this repo at https://yantra-commons.github.io/yc-website/.
// With a custom domain, set SITE_URL to it and BASE_PATH to "/" (in the Pages workflow).
const site = process.env.SITE_URL || 'https://yantra-commons.github.io';
const base = process.env.BASE_PATH || '/yc-website';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  output: 'static',
  integrations: [sitemap()],
  build: { inlineStylesheets: 'auto' },
});
