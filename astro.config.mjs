import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://afterdarkdesigns.co.uk',
  integrations: [sitemap({ filter: (page) => !page.includes('/portfolio') })],
});
