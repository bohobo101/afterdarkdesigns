import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://afterdarkdesigns.co.uk',
  build: { format: 'file' },
  integrations: [sitemap({ filter: (page) => !page.includes('/portfolio') })],
});
