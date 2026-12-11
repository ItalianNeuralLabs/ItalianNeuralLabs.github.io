import type { Lang } from './blog';

export const UI = {
  it: {
    siteTitle: 'Italian Neural Labs',
    tagline: 'Appunti e articoli su intelligenza artificiale, reti neurali e ricerca aperta.',
    nav: { home: 'Home', blog: 'Blog', tags: 'Tag', about: 'Chi siamo' },
    latestPosts: 'Ultimi articoli',
    allPosts: 'Tutti gli articoli',
    readMore: 'Leggi',
    searchPlaceholder: 'Cerca tra gli articoli…',
    searchEmpty: 'Nessun articolo trovato.',
    publishedOn: 'Pubblicato il',
    updatedOn: 'Aggiornato il',
    by: 'di',
    onThisPage: 'In questa pagina',
    tags: 'Tag',
    otherLanguage: 'English version',
    rss: 'Feed RSS',
    footerNote: '© Italian Neural Labs — blog statico costruito con Astro e Svelte.',
    notFoundTitle: 'Pagina non trovata',
    notFoundBody: 'La pagina che stai cercando non esiste (o è stata spostata).',
    backHome: 'Torna alla home',
    aboutTitle: 'Chi siamo',
    aboutBody: [
      'Italian Neural Labs è un progetto editoriale aperto dedicato alle reti neurali e all’intelligenza artificiale: tutorial, spiegazioni tecniche e note di ricerca, in italiano e in inglese.',
      'Questo blog è interamente statico: i contenuti sono file MDX versionati su GitHub e il sito viene generato con Astro, con isole interattive in Svelte 5.',
    ],
  },
  en: {
    siteTitle: 'Italian Neural Labs',
    tagline: 'Notes and articles on artificial intelligence, neural networks, and open research.',
    nav: { home: 'Home', blog: 'Blog', tags: 'Tags', about: 'About' },
    latestPosts: 'Latest posts',
    allPosts: 'All posts',
    readMore: 'Read',
    searchPlaceholder: 'Search posts…',
    searchEmpty: 'No posts found.',
    publishedOn: 'Published on',
    updatedOn: 'Updated on',
    by: 'by',
    onThisPage: 'On this page',
    tags: 'Tags',
    otherLanguage: 'Versione italiana',
    rss: 'RSS feed',
    footerNote: '© Italian Neural Labs — static blog built with Astro and Svelte.',
    notFoundTitle: 'Page not found',
    notFoundBody: 'The page you are looking for does not exist (or has moved).',
    backHome: 'Back to home',
    aboutTitle: 'About',
    aboutBody: [
      'Italian Neural Labs is an open editorial project about neural networks and artificial intelligence: tutorials, technical explainers, and research notes, in Italian and in English.',
      'This blog is fully static: content lives in MDX files versioned on GitHub and the site is generated with Astro, with interactive islands in Svelte 5.',
    ],
  },
} as const;

export type UIStrings = (typeof UI)[Lang];

export function ui(lang: Lang): UIStrings {
  return UI[lang];
}
