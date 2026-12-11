// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
// This is a GitHub *user* site repo (<org>.github.io), so the site is served
// from the root: no `base` path is needed (or wanted).
export default defineConfig({
  site: 'https://italianneuralabs.github.io',
  integrations: [
    mdx(),
    svelte(),
    sitemap({
      i18n: {
        defaultLocale: 'it',
        locales: {
          it: 'it-IT',
          en: 'en',
        },
      },
    }),
  ],
  // Italian is the default locale and is served unprefixed (/blog/...);
  // English lives under /en/...
  i18n: {
    defaultLocale: 'it',
    locales: ['it', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
