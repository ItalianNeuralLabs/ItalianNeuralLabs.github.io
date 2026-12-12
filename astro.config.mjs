// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import svelte from '@astrojs/svelte';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import { satteriKatex } from './plugins/satteri-katex.js';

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
  // Math: Sätteri parses $…$ / $$…$$ natively; the MDAST plugin renders them
  // with KaTeX at build time (no client-side JS). MDX files inherit this
  // processor from `markdown.processor` by default.
  markdown: {
    processor: satteri({
      features: { math: true },
      mdastPlugins: [satteriKatex()],
    }),
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
