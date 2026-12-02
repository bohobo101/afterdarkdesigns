import { defineConfig } from 'tinacms';

// Edit content at /admin. Sign up free at tina.io, connect the GitHub repo,
// then set TINA_CLIENT_ID and TINA_TOKEN as environment variables.
export default defineConfig({
  branch: process.env.TINA_BRANCH || 'main',
  clientId: process.env.TINA_CLIENT_ID || '',
  token: process.env.TINA_TOKEN || '',
  build: { outputFolder: 'admin', publicFolder: 'public' },
  // Images live in src/assets (art/ and covers/), so Astro can optimise them.
  media: { tina: { mediaRoot: '', publicFolder: 'src/assets' } },
  schema: {
    collections: [
      {
        name: 'home', label: 'Home page', path: 'content/site', format: 'json',
        ui: { allowedActions: { create: false, delete: false } },
        fields: [
          { type: 'string', name: 'name', label: 'Your name' },
          { type: 'string', name: 'tagline', label: 'Tagline', ui: { component: 'textarea' } },
          { type: 'string', name: 'epigraph', label: 'Quotation' },
          { type: 'string', name: 'epigraphSource', label: 'Quotation source' },
          { type: 'string', name: 'uxIntro', label: 'UX introduction', ui: { component: 'textarea' } },
          { type: 'string', name: 'uxResearch', label: 'UX research line', ui: { component: 'textarea' } },
          { type: 'string', name: 'aboutTitle', label: 'About heading' },
          { type: 'string', name: 'about', label: 'About text', ui: { component: 'textarea' } },
          { type: 'string', name: 'email', label: 'Contact email' },
          { type: 'string', name: 'linkedin', label: 'LinkedIn URL' },
          { type: 'string', name: 'appTitle', label: 'App name' },
          { type: 'string', name: 'appText', label: 'App description', ui: { component: 'textarea' } },
          { type: 'string', name: 'appUrl', label: 'App link' },
        ],
      },
      {
        name: 'ux', label: 'UX projects', path: 'content/ux', format: 'md',
        fields: [
          { type: 'string', name: 'title', label: 'Title', isTitle: true, required: true },
          { type: 'string', name: 'client', label: 'Client' },
          { type: 'string', name: 'role', label: 'Role' },
          { type: 'string', name: 'years', label: 'Years' },
          { type: 'string', name: 'logo', label: 'Logo file path (for example /logos/name.svg)' },
          { type: 'number', name: 'order', label: 'Order on page' },
          { type: 'rich-text', name: 'body', label: 'Summary', isBody: true },
        ],
      },
      {
        name: 'writing', label: 'Writing', path: 'content/writing', format: 'md',
        fields: [
          { type: 'string', name: 'title', label: 'Title', isTitle: true, required: true },
          { type: 'string', name: 'kind', label: 'Type (novel, poetry...)' },
          { type: 'number', name: 'order', label: 'Order on page' },
          { type: 'image', name: 'image', label: 'Cover image' },
          { type: 'string', name: 'imageAlt', label: 'Cover description (for screen readers)' },
          { type: 'rich-text', name: 'body', label: 'Description', isBody: true },
        ],
      },
      {
        name: 'art', label: 'Art', path: 'content/art', format: 'md',
        fields: [
          { type: 'string', name: 'title', label: 'Title', isTitle: true, required: true },
          { type: 'string', name: 'medium', label: 'Medium and year' },
          { type: 'image', name: 'image', label: 'Image' },
          { type: 'string', name: 'alt', label: 'Image description (for screen readers)', ui: { component: 'textarea' } },
          { type: 'number', name: 'order', label: 'Order on page' },
        ],
      },
    ],
  },
});
