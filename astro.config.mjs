import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://afterdarkdesigns.co.uk',
  build: { format: 'file' },
  integrations: [react(), sitemap({ filter: (page) => !page.includes('/portfolio') && !page.includes('/money'), customPages: ['https://afterdarkdesigns.co.uk/playbook'] })],
});
